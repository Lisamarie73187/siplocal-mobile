import { useCallback, useEffect, useMemo, useRef } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated'
import Mapbox, { Camera, MapView, MarkerView, PointAnnotation } from '@rnmapbox/maps'
import Config from 'react-native-config'

import type { UseMapResult } from '@/hooks/useMap'
import type { ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import type { HappyHourSlotWithDeals } from '@/types/venue'
import { getVenueMapPinStatus, type MapPinStatus } from '@/utils/happyHour'

import { MapZoomControls } from './MapZoomControls'

Mapbox.setAccessToken(Config.MAPBOX_TOKEN ?? '')

const MIN_ZOOM = 9
const MAX_ZOOM = 18
const ZOOM_STEP = 1

export interface MapPinVenue {
  id: string
  lat: number
  lng: number
  happy_hour_slots: HappyHourSlotWithDeals[]
  city: { timezone: string }
}

export interface VenueMapProps {
  venues: MapPinVenue[]
  map: UseMapResult
  viewDay: ViewDayFilter
  loading?: boolean
  selectedVenueId: string | null
  onVenueSelect: (venueId: string) => void
  zoomControlsBottom: number
  eventPinStatusByVenueId?: Map<string, MapPinStatus>
  userLocation?: { latitude: number; longitude: number } | null
}

function pinColor(pinColors: Record<string, string>, status: MapPinStatus, isSelected: boolean): string {
  if (isSelected) {
    return pinColors.selected
  }
  return pinColors[status] ?? pinColors.quiet
}

function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

interface MapVenuePinProps {
  color: string
  isSelected: boolean
  isHappeningNow: boolean
  haloColor: string
  haloBackground: string
}

function MapVenuePin({ color, isSelected, isHappeningNow, haloColor, haloBackground }: MapVenuePinProps) {
  const pulseScale = useSharedValue(1)
  const pulseOpacity = useSharedValue(0.7)

  useEffect(() => {
    if (!isHappeningNow || isSelected) {
      pulseScale.value = 1
      pulseOpacity.value = 0
      return
    }
    pulseScale.value = withRepeat(
      withTiming(1.9, { duration: 1400, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    )
    pulseOpacity.value = withRepeat(
      withTiming(0, { duration: 1400, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    )
  }, [isHappeningNow, isSelected, pulseScale, pulseOpacity])

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }))

  if (!isSelected) {
    return (
      <View pointerEvents="none" style={styles.pinWrap}>
        {isHappeningNow ? (
          <Animated.View style={[styles.pulseRing, { borderColor: color }, pulseStyle]} />
        ) : null}
        <View style={[styles.pin, { backgroundColor: color }]} />
      </View>
    )
  }

  return (
    <View pointerEvents="none" style={styles.pinSelectedWrap}>
      <View style={[styles.pinHalo, { borderColor: haloColor, backgroundColor: haloBackground }]} />
      <View style={[styles.pin, styles.pinSelected, { backgroundColor: color, shadowColor: haloColor }]} />
    </View>
  )
}

export function VenueMap({
  venues,
  map,
  viewDay,
  loading,
  selectedVenueId,
  onVenueSelect,
  zoomControlsBottom,
  eventPinStatusByVenueId,
  userLocation,
}: VenueMapProps) {
  const { colors, pinColors, resolvedMode } = useTheme()
  const now = useMemo(() => new Date(), [])
  const cameraRef = useRef<Camera>(null)
  const { viewport, flyToSeq, setViewport } = map

  const orderedVenues = useMemo(() => {
    if (!selectedVenueId) {
      return venues
    }
    const selected = venues.find((venue) => venue.id === selectedVenueId)
    if (!selected) {
      return venues
    }
    return [...venues.filter((venue) => venue.id !== selectedVenueId), selected]
  }, [venues, selectedVenueId])

  const applyZoom = useCallback(
    (nextZoom: number): void => {
      const zoomLevel = clampZoom(nextZoom)
      cameraRef.current?.setCamera({
        zoomLevel,
        animationDuration: 200,
      })
      setViewport({ zoom: zoomLevel })
    },
    [setViewport],
  )

  const zoomIn = useCallback((): void => {
    applyZoom(viewport.zoom + ZOOM_STEP)
  }, [applyZoom, viewport.zoom])

  const zoomOut = useCallback((): void => {
    applyZoom(viewport.zoom - ZOOM_STEP)
  }, [applyZoom, viewport.zoom])

  useEffect(() => {
    if (flyToSeq === 0) {
      return
    }
    cameraRef.current?.setCamera({
      centerCoordinate: [viewport.longitude, viewport.latitude],
      zoomLevel: viewport.zoom,
      animationMode: 'flyTo',
      animationDuration: 600,
    })
    // Only fly when a venue selection triggers flyToVenue, not after user pinch/pan.
  }, [flyToSeq])

  if (loading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.muted }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        styleURL={resolvedMode === 'dark' ? Mapbox.StyleURL.Dark : Mapbox.StyleURL.Street}
        zoomEnabled
        scrollEnabled
        pitchEnabled={false}
        rotateEnabled={false}
        gestureSettings={{
          pinchZoomEnabled: true,
          pinchPanEnabled: true,
          doubleTapToZoomInEnabled: true,
          doubleTouchToZoomOutEnabled: true,
          quickZoomEnabled: true,
          panEnabled: true,
        }}
        onMapIdle={(state) => {
          const center = state.properties.center
          setViewport({
            latitude: center[1],
            longitude: center[0],
            zoom: state.properties.zoom,
          })
        }}
      >
        <Camera
          ref={cameraRef}
          defaultSettings={{
            centerCoordinate: [viewport.longitude, viewport.latitude],
            zoomLevel: viewport.zoom,
          }}
        />
        {orderedVenues.map((venue) => {
          const pinStatus =
            eventPinStatusByVenueId?.get(venue.id) ??
            getVenueMapPinStatus(venue.happy_hour_slots, now, venue.city.timezone, viewDay)
          const isSelected = selectedVenueId === venue.id
          const color = pinColor(pinColors, pinStatus, isSelected)

          const isHappeningNow = pinStatus === 'happening_now'

          if (isHappeningNow) {
            return (
              <MarkerView
                key={`${venue.id}-${isSelected ? 'selected' : 'default'}`}
                coordinate={[venue.lng, venue.lat]}
                isSelected={isSelected}
              >
                <Pressable onPress={() => onVenueSelect(venue.id)} accessibilityRole="button">
                  <MapVenuePin
                    color={color}
                    isSelected={isSelected}
                    isHappeningNow
                    haloColor={colors.dark}
                    haloBackground={`${colors.mapSelected}55`}
                  />
                </Pressable>
              </MarkerView>
            )
          }

          return (
            <PointAnnotation
              key={`${venue.id}-${isSelected ? 'selected' : 'default'}`}
              id={venue.id}
              coordinate={[venue.lng, venue.lat]}
              selected={isSelected}
              onSelected={() => onVenueSelect(venue.id)}
            >
              <MapVenuePin
                color={color}
                isSelected={isSelected}
                isHappeningNow={false}
                haloColor={colors.dark}
                haloBackground={`${colors.mapSelected}55`}
              />
            </PointAnnotation>
          )
        })}
        {userLocation ? (
          <MarkerView coordinate={[userLocation.longitude, userLocation.latitude]}>
            <View pointerEvents="none" style={styles.userLocationWrap}>
              <View style={[styles.userLocationHalo, { backgroundColor: `${colors.userLocation}33` }]} />
              <View style={[styles.userLocationDot, { backgroundColor: colors.userLocation }]} />
            </View>
          </MarkerView>
        ) : null}
      </MapView>
      <MapZoomControls onZoomIn={zoomIn} onZoomOut={zoomOut} bottom={zoomControlsBottom} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2.5,
  },
  pin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  pinSelectedWrap: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinHalo: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
  },
  pinSelected: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 6,
  },
  userLocationWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userLocationHalo: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  userLocationDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
})

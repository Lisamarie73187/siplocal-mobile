export type RootStackParamList = {
  Welcome: undefined
  MainTabs: { screen?: keyof MainTabParamList } | undefined
  VenueDetail: { venueId: string }
}

export type MainTabParamList = {
  Explore: undefined
  Favorites: undefined
  Profile: undefined
}

import type { ReactNode } from 'react'
import { Modal, View } from 'react-native'

import { sheetStyles } from './menuPhotoSheetStyles'

export interface SheetModalProps {
  visible: boolean
  onRequestClose: () => void
  children: ReactNode
}

/** Fade-in bottom sheet shell shared by menu-photo submission modals. */
export function SheetModal({ visible, onRequestClose, children }: SheetModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onRequestClose}>
      <View style={sheetStyles.overlay}>
        <View style={sheetStyles.sheet}>{children}</View>
      </View>
    </Modal>
  )
}

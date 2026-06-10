import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native'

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
      <KeyboardAvoidingView
        style={sheetStyles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={sheetStyles.backdrop} onPress={onRequestClose} />
        <View style={sheetStyles.sheet}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={sheetStyles.sheetContent}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

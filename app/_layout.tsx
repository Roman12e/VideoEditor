import { View } from 'react-native';

import { EditorScreen } from '../components/src/EditorScreen';

export default function RootLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <EditorScreen />
    </View>
  )
}

import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useInvestor } from '@/contexts/investor-context';

export default function EntryGate() {
  const { investor, isHydrating } = useInvestor();

  if (isHydrating) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="small" color={Brand.blue} />
      </View>
    );
  }

  if (investor) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/onboarding" />;
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

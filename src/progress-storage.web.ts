import AsyncStorage from '@react-native-async-storage/async-storage';

const key = 'axiom.training.v2';

export async function readProgress() {
  return await AsyncStorage.getItem(key) ?? await AsyncStorage.getItem('axiom.training.v1');
}

export function writeProgress(value: string) {
  return AsyncStorage.setItem(key, value);
}

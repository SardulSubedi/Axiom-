import AsyncStorage from '@react-native-async-storage/async-storage';
import { SQLiteStorage } from 'expo-sqlite/kv-store';

const db = new SQLiteStorage('axiom.db');
const key = 'axiom.training.v2';

export async function readProgress() {
  return await db.getItemAsync(key) ?? await AsyncStorage.getItem('axiom.training.v1');
}

export function writeProgress(value: string) {
  return db.setItemAsync(key, value);
}

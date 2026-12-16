// ============================================================
// Layout das abas.
//
// Este arquivo define as ABAS do rodapé do app.
// A pasta "(tabs)" agrupa os arquivos, mas NÃO aparece na URL:
//   src/app/(tabs)/categories.tsx  →  /categories
//
// O componente <Tabs> abaixo cria a barra de abas.
// ============================================================

import { Tabs } from 'expo-router';
import { Stack, router } from 'expo-router';
import { Text, TouchableOpacity } from 'react-native';
import { colors } from '@/styles/global';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        // Cor de fundo da barra de abas
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#ffffff',
      }}
    >
      {/* Aba 1 — Inventário
          O arquivo index.tsx dentro de (tabs) é a rota "/" */}
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Inventário',
          tabBarIcon: ({ focused }) => (
            <Text style={{
              fontSize: focused ? 20 : 15,
              opacity: focused ? 1 : 0.2,
            }}>
              📦
            </Text>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.dismissAll()}
              style={{ marginRight: 10, paddingHorizontal: 30 }}
            >
              <Text style={{ fontSize: 24, color: '#fff' }}>
                ⌂
              </Text>
            </TouchableOpacity>
          ),

        }}
      />

      {/* Aba 2 — Categorias */}
      <Tabs.Screen
        name="categories"
        options={{
          title: 'Categorias',
          tabBarIcon: ({ focused }) => (
            <Text style={{
              fontSize: focused ? 20 : 15,
              opacity: focused ? 1 : 0.2,
            }}>
              🏷️
            </Text>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.dismissAll()}
              style={{ marginRight: 10, paddingHorizontal: 30 }}
            >
              <Text style={{ fontSize: 24, color: '#fff' }}>
                ⌂
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
    </Tabs>
  );
}

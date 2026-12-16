// ============================================================
// Rota: Inventário (aba 1 / tela)
//
// Diferença em relação ao componente de tela antigo:
// rotas do expo-router NÃO recebem props. A navegação é feita
// com o objeto `router`, importado do expo-router.
// ============================================================

import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useState, useCallback } from 'react';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useProducts } from '@/hooks/productsContext';
import { useCategories } from '@/hooks/categoriesContext';
import { ProductListItem } from '@/components/ProductListItem';
import { EmptyState } from '@/components/EmptyState';
import { Product } from '@/models/product';
import { colors, spacing, globalStyles } from '@/styles/global';
import { productsRepository } from '@/repositories/productsRepository';

export default function InventoryScreen() {
  const { products, loading } = useProducts();
  const { categories } = useCategories();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | undefined | null>(undefined);

  // ---------------------------------------------------------
  // Filtra a lista em memória.
  //
  // A lista inteira já vem pronta do banco (products). Aqui
  // aplicamos só o que o usuário digitou/selecionou.
  // Para listas muito grandes o ideal seria filtrar no SQL
  // (ver productsRepository.listFiltered), mas para este
  // projeto local a filtragem em memória é suficiente e mais
  // simples.
  // ---------------------------------------------------------
  const filtered = products.filter((p) => {
    const matchSearch = search
      ? (p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.barcode?.toLowerCase().includes(search.toLowerCase()))
      : true;
    const matchCategory = categoryFilter !== undefined
      ? p.category_id === categoryFilter
      : true;
    return matchSearch && matchCategory;
  });

  // ---------------------------------------------------------
  // "+ Adicionar" → abre o editor em modo de criação.
  // A string "novo" dentro da URL avisa a rota que é criação.
  // ---------------------------------------------------------
  const onAddPress = () => {
    router.push('/product/novo');
  };

  // ---------------------------------------------------------
  // Toque num produto da lista → abre o editor em modo de
  // edição, carregando o id do produto na URL.
  //
  // Formato do objeto: o primeiro campo é o caminho da rota
  // e o segundo são os parâmetros. O [id] do arquivo
  // product/[id].tsx recebe o valor de params.id.
  // ---------------------------------------------------------
  const onProductPress = (product: Product) => {
    router.push({
      pathname: '/movement/[id]',
      params: { id: String(product.id) },
    });
  };

  const onScanPress = () => {
    router.push('/scanner')
  };

  const onHomePress = () => {
    router.push('/index')
  };

  const { barcode } = useLocalSearchParams<{ barcode?: string }>();

  useFocusEffect(
    useCallback(() => {
      if (!barcode) return;

      const existing = productsRepository.findByBarcode(barcode);

      if (existing) {
        router.push({
          pathname: '/product/[id]',
          params: { id: String(existing.id) },
        });
      } else {
        router.push({
          pathname: '/product/[id]',
          params: { id: 'novo', barcode },
        });
      }

      // Limpa o parâmetro para não disparar de novo ao voltar do editor
      router.setParams({ barcode: undefined });
    }, [barcode])
  );

  return (
    <View style={globalStyles.screen}>
      <View style={styles.header}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome ou código"
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity style={styles.scanButton} onPress={onScanPress}>
          <Text style={styles.scanText}>Escanear</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterBar}>
        <Text style={styles.filterLabel}>Categorias ({categories.length}):</Text>
        <ScrollView horizontal={true}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={String(cat.id)}
              style={[styles.filterChip, categoryFilter === cat.id && styles.chipActive]}
              onPress={() => setCategoryFilter(categoryFilter === cat.id ? undefined : cat.id)}
            >
              <Text style={[
                {
                  color: cat.color,
                  textShadowColor: 'black',
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 2
                },
                categoryFilter === cat.id && styles.chipActiveText]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.filterChip, categoryFilter === null && styles.chipActive]}
            onPress={() => setCategoryFilter(null)}
          >
            <Text style={[styles.chipText, categoryFilter === null && styles.chipActiveText]}>
              sem categoria
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, categoryFilter === undefined && styles.chipActive]}
            onPress={() => setCategoryFilter(undefined)}
          >
            <Text style={[styles.chipText, categoryFilter === undefined && styles.chipActiveText]}>
              Todas
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </View>

      <View style={styles.listContainer}>
        {loading ? (
          <EmptyState message="Carregando..." />
        ) : filtered.length === 0 ? (
          <EmptyState message="Nenhum produto encontrado." />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => {
              const category = categories.find(c => c.id === item.category_id);
              return (
                <ProductListItem
                  product={item}
                  category={category}
                  onPress={onProductPress}
                />
              );
            }}
          />
        )}
      </View>

      <TouchableOpacity style={styles.fab} onPress={onAddPress}>
        <Text style={styles.fabText}>+ Adicionar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    fontSize: 16,
    color: colors.text,
    marginRight: spacing.s,
  },
  scanButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
  },
  scanText: {
    color: '#fff',
    fontWeight: '600',
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc6c6'
  },
  filterLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginRight: spacing.s,
    alignSelf: 'center',
  },
  filterChip: {
    backgroundColor: '#e1e0e0', // 
    borderRadius: 20,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.xs,
    marginRight: spacing.s,
  },
  chipActive: {
    borderRadius: 20,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipActiveText: {
    fontSize: 18,
  },
  listContainer: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    bottom: 64,
    right: spacing.l,
    backgroundColor: colors.primary,
    borderRadius: 30,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

// ============================================================
// Rota: Movimentação de estoque
//
// Mostra o produto e permite registrar entrada/saída de unidades.
// Também tem acesso ao editor de produto (editar/excluir).
// ============================================================

import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useProducts } from '@/hooks/productsContext';
import { colors, spacing, globalStyles } from '@/styles/global';
import { movementsRepository } from '@/repositories/movementsRepository';

export default function MovementScreen() {
  const { products, adjustQuantity } = useProducts();
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = Number(id);
  const product = products.find((p) => p.id === productId);

  const [quantity, setQuantity] = useState('');
  const [type, setType] = useState<'in' | 'out'>('in');

  if (!product) {
    return (
      <View style={globalStyles.card}>
        <Text style={globalStyles.title}>Produto não encontrado.</Text>
      </View>
    );
  }

  const handleMovement = () => {
    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) {
      Alert.alert('Atenção', 'Informe uma quantidade válida.');
      return;
    }

    // Registra a movimentação no banco
    /*
          movementsRepository.create({
            product_id: productId,
            type,
            quantity: qty,
          });
     */
    // Atualiza a quantidade do produto
    const delta = type === 'in' ? qty : -qty;
    adjustQuantity(productId, delta);

    Alert.alert('Sucesso', `${type === 'in' ? 'Entrada' : 'Saída'} de ${qty} unidade(s) registrada.`);
    setQuantity('');
  };

  return (
    <View style={[globalStyles.screen, {paddingBottom: '50'} ]}>
      {/* Header com nome do produto e botão editar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push(`/product/${productId}`)}>
          <Text style={styles.editText}>Editar / Excluir</Text>
        </TouchableOpacity>
      </View>
      <ScrollView>
        <View style={[styles.header, { justifyContent: 'center' }]}>
          <Text style={[styles.title, { color: colors.primary }, { textAlign: 'center' }]}>{product.name}</Text>
        </View>

        {/* Informações do produto */}
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Quantidade atual:</Text>
          <Text style={styles.infoValue}>{product.quantity} {product.unit_type}</Text>
          {product.barcode && (
            <Text style={styles.infoBarcode}>Código: {product.barcode}</Text>
          )}
        </View>

        {/* Seletor de tipo: Entrada ou Saída */}
        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[styles.typeButton, type === 'in' && styles.typeButtonActive]}
            onPress={() => setType('in')}
          >
            <Text style={[styles.typeText, type === 'in' && styles.typeTextActive]}>
              Entrada
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, type === 'out' && styles.typeButtonActive]}
            onPress={() => setType('out')}
          >
            <Text style={[styles.typeText, type === 'out' && styles.typeTextActive]}>
              Saída
            </Text>
          </TouchableOpacity>
        </View>

        {/* Campo de quantidade */}
        <TextInput
          style={styles.input}
          placeholder="Quantidade"
          placeholderTextColor={colors.textSecondary}
          keyboardType="numeric"
          value={quantity}
          onChangeText={setQuantity}
        />

        {/* Botão de confirmar */}
        <TouchableOpacity style={styles.confirmButton} onPress={handleMovement}>
          <Text style={styles.confirmButtonText}>
            Confirmar {type === 'in' ? 'Entrada' : 'Saída'}
          </Text>
        </TouchableOpacity>
        <View style={globalStyles.infomationsCard}>
          <View>
            <Text style={globalStyles.cardTitle}>Detalhes do produto:</Text>
          </View>
          <View style={[globalStyles.flexRow]}>
            <Text style={globalStyles.cardText}>Categoria: </Text>
            <Text>{product.category_name}</Text>
          </View>
          <View style={globalStyles.flexRow}>
            <Text style={globalStyles.cardText}>Descrição: </Text>
            <Text>{product.description}</Text>
          </View>
          <View style={globalStyles.flexRow}>
            <Text style={globalStyles.cardText}>Marcação/aviso de estoque baixo: </Text>
            <Text>{product.min_quantity}</Text>
          </View>
          <View style={globalStyles.flexRow}>
            <Text style={globalStyles.cardText}>Registrado em: </Text>
            <Text>{product.created_at}</Text>
          </View>
          <View style={globalStyles.flexRow}>
            <Text style={globalStyles.cardText}>Atualizado em: </Text>
            <Text>{product.updated_at}</Text>
          </View>
        </View>
      </ScrollView>
    </View>

  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',

    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backText: { color: colors.primary, fontSize: 16 },
  title: { fontSize: 18, fontWeight: '600', color: colors.text },
  editText: { color: colors.primary, fontSize: 16 },
  infoCard: {
    backgroundColor: colors.card,
    margin: spacing.m,
    padding: spacing.m,
    borderRadius: 8,
  },
  infoLabel: { fontSize: 14, color: colors.textSecondary },
  infoValue: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  infoBarcode: { fontSize: 14, color: colors.textSecondary, marginTop: 8 },
  typeSelector: {
    flexDirection: 'row',
    marginHorizontal: spacing.m,
    marginBottom: spacing.m,
  },
  typeButton: {
    flex: 1,
    padding: spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeText: { fontSize: 16, color: colors.text },
  typeTextActive: { color: '#fff', fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.m,
    marginHorizontal: spacing.m,
    marginBottom: spacing.m,
    fontSize: 16,
    color: colors.text,
  },
  confirmButton: {
    backgroundColor: colors.primary,
    margin: spacing.m,
    padding: spacing.m,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});


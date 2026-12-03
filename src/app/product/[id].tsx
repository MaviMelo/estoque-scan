// ============================================================
// Rota: Editor de produto
//
// URLs possíveis desta rota:
//   /product/novo  →  modo criação
//   /product/5     →  modo edição do produto id 5
//
// O "[id]" no nome do arquivo é um parâmetro dinâmico.
// O router entrega o valor pelo hook useLocalSearchParams().
// ============================================================

import { View, Text, TextInput, Pressable, TouchableOpacity, StyleSheet, Alert, Modal, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useProducts } from '@/hooks/productsContext';
import { useCategories } from '@/hooks/categoriesContext';
import { colors, spacing, globalStyles } from '@/styles/global';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

export default function EditorScreen() {
  const { products, createProduct, updateProduct, deleteProduct } = useProducts();
  const { categories } = useCategories();

  // ---------------------------------------------------------
  // Lê os parâmetros da URL.
  //
  // O useLocalSearchParams devolve os valores que vieram no
  // objeto params do router.push(...). Como a rota é
  // "product/[id]", o parâmetro se chama "id".
  //
  // Ele vem como string, porque tudo na URL é texto.
  // ---------------------------------------------------------
  const { id, barcode } = useLocalSearchParams<{ id: string; barcode?: string }>();

  // "novo" = estamos criando. Qualquer outra coisa = edição.
  const isNew = id === 'novo';
  const productId = isNew ? undefined : Number(id);

  // ---------------------------------------------------------
  // Busca o produto na lista para preencher os campos.
  //
  // Se ele não estiver na lista (ex: foi filtrado fora), o
  // find devolve undefined e os campos ficam vazios.
  // ---------------------------------------------------------
  const product = products.find((p) => p.id === productId);

  // ---------------------------------------------------------
  // Estado dos campos do formulário.
  //
  // O useState recebe um valor inicial. Na primeira renderização
  // ele usa esse valor; depois passa a usar o setX.
  //
  // Atenção: se o produto for carregado do banco DEPOIS do
  // primeiro render, os campos não se atualizam sozinhos. Como
  // o Context já carrega os produtos antes de exibir a tela,
  // isso funciona no nosso caso.
  // ---------------------------------------------------------
  const [name, setName] = useState(product?.name ?? '');
  const [barcodeValue, setBarcodeValue] = useState(product?.barcode || barcode || '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [quantity, setQuantity] = useState(String(product?.quantity ?? 0));
  const [unitType, setUnitType] = useState(String(product?.unit_type ?? ''));
  const [minQuantity, setMinQuantity] = useState(String(product?.min_quantity ?? 0));
  const [categoryId, setCategoryId] = useState<number | null | undefined>(product?.category_id ?? null);
  const [expirationDate, setExpirationDate] = useState<Date | undefined | null>(product?.expiration_date ? new Date(product.expiration_date) : undefined);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);

  const showDatepicker = () => {
    DateTimePickerAndroid.open({
      value: expirationDate || new Date(),
      onChange: (event, date) => {
        if (date) setExpirationDate(date);
      },
      mode: 'date',
    });
  };

  const onSavePress = () => {
    if (!name.trim()) {
      Alert.alert('Atenção', 'Informe o nome do produto.');
      return;
    }

    const input = {
      barcode: barcodeValue || undefined,
      name: name.trim(),
      description: description || undefined,
      quantity: parseInt(quantity, 10) || 0,
      min_quantity: parseInt(minQuantity, 10) || 0,
      unit_type: unitType || undefined,
      category_id: categoryId || null,
      expiration_date: expirationDate ? expirationDate.toISOString().split('T')[0] : null,
    };

    if (productId) {
      updateProduct(productId, input);
    } else {
      createProduct(input);
    }

    // Volta para a tela anterior (o inventário).
    router.back();
  };

  const onDeletePress = () => {
    if (!productId) return;
    Alert.alert(
      'Excluir produto',
      `Tem certeza que deseja excluir "${name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            deleteProduct(productId);
            router.back();
          },
        },
      ]
    );
  };

  const onCategorySelectPress = () => {
    setIsCategoryModalVisible(true);
  };

  return (
    <View style={globalStyles.screen}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <Text style={styles.closeText}>Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{isNew ? 'Novo Produto' : 'Editar Produto'}</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: spacing.xl * 2 }]}>
          <View style={styles.card}>
            <TextInput
              style={[styles.input, styles.textArea]}
              multiline={true}
              numberOfLines={2}
              textAlignVertical="top"
              placeholder="Nome do produto"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              multiline={true}
              numberOfLines={2}
              textAlignVertical="top"
              placeholder="Código de barras"
              value={barcodeValue}
              onChangeText={setBarcodeValue}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              multiline={true}
              numberOfLines={6}
              textAlignVertical="top"
              placeholder="Descrição"
              value={description}
              onChangeText={setDescription}
            />
            <TextInput
              style={styles.input}
              placeholder="Quantidade"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Unidade de medida, ex.: kg, L, ml, m, etc."
              value={unitType}
              onChangeText={setUnitType}
            />
            <Text>Quantidade mínima (alerta estoque baixo):</Text>
            <TextInput
              style={styles.input}
              placeholder="Quantidade mínima (alerta estoque baixo)."
              value={minQuantity}
              onChangeText={setMinQuantity}
              keyboardType="numeric"
            />

            <Pressable></Pressable>
            
            <Text>Data de validade:</Text>
            <View style={styles.flexRow}>
              <TouchableOpacity style={styles.input} onPress={showDatepicker}>
                <Text style={expirationDate ? { color: colors.text } : { color: colors.textSecondary }}>
                  {expirationDate ? expirationDate.toLocaleDateString() : ' Sem prazo '}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, {marginTop: -17}]} onPress={() => setExpirationDate(null)}>
                <Text style={styles.buttonText}> Indefinida </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.categoryLabel}>Selecionar Categoria:</Text>
            <TouchableOpacity style={styles.categorySelect} onPress={onCategorySelectPress}>
              <Text style={styles.categoryValue}>
                {categories.find((c) => c.id === categoryId)?.name || 'Sem categoria'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={onSavePress}>
              <Text style={styles.buttonText}>{isNew ? 'Criar' : 'Salvar'}</Text>
            </TouchableOpacity>
            {!isNew && (
              <TouchableOpacity style={styles.buttonDelete} onPress={onDeletePress}>
                <Text style={styles.buttonDeleteText}>Excluir</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={isCategoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecione uma Categoria</Text>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => { setCategoryId(null); setIsCategoryModalVisible(false); }}
            >
              <Text style={categoryId === null ? { fontWeight: 'bold', color: colors.primary } : {}}>Sem categoria</Text>
            </TouchableOpacity>

            {categories.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={styles.modalItem}
                onPress={() => { setCategoryId(c.id ?? null); setIsCategoryModalVisible(false); }}
              >
                <Text style={categoryId === c.id ? { fontWeight: 'bold', color: colors.primary } : {}}>{c.name}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setIsCategoryModalVisible(false)}
            >
              <Text style={{ color: 'white', fontWeight: '600' }}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: {
    padding: spacing.s,
  },
  closeText: {
    fontSize: 16,
    color: colors.primary,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.m,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.m,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.m,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.m,
  },
  textArea: {
    minHeight: 60,
    paddingTop: spacing.m,
  },
  categoryLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  categorySelect: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.m,
    marginBottom: spacing.m,
  },
  categoryValue: {
    fontSize: 16,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.m,
    alignItems: 'center',
    marginTop: spacing.s,
    padding: spacing.l
  },
  buttonSelected:{
    borderWidth: 3,
    borderColor: colors.success,
    borderRadius: 10,

  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonDelete: {
    backgroundColor: colors.error,
    borderRadius: 8,
    paddingVertical: spacing.m,
    alignItems: 'center',
    marginTop: spacing.s,
  },
  buttonDeleteText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.m,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.m,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: spacing.m,
  },
  modalItem: {
    paddingVertical: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeModalButton: {
    marginTop: spacing.m,
    backgroundColor: colors.primary,
    padding: spacing.m,
    alignItems: 'center',
    borderRadius: 8,
  },
});

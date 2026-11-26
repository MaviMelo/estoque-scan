import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Product } from '../models/product';
import { Category  } from '../models/category';

type Props = {
  product: Product;
  category?: Category;
  onPress: (product: Product) => void;
};

// Calcula a cor do texto da validade com base nos dias restantes.
// Verde: ainda tem mais de 8 dias. Amarelo: vence em até 8 dias.
// Vermelho: já venceu. Sem data: sem cor (undefined).
function corDaValidade(expiration_date?: string) {
  if (!expiration_date) return undefined;
  const [ano, mes, dia] = expiration_date.split('-').map(Number);
  const validade = new Date(ano, mes - 1, dia);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dias = Math.round((validade.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  if (dias < 0) return styles.textRed;   // já venceu
  if (dias <= 8) return styles.textYelow; // vence em até 8 dias
  return styles.textGreen; // ainda tem prazo
}

export function ProductListItem({ product, category, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.item} onPress={() => onPress(product)}>
      <View style={styles.body}>
        <Text style={styles.name}>{product.name}</Text>
        <View style={[styles.flexRow, ]}>
          <Text style={styles.meta}>
            {product.barcode ? `Código: ${product.barcode}` : 'Sem código'}
          </Text>
          {product.category_name && (
            <Text style={[
              styles.categoryTag, 
              { backgroundColor: category?.color }
            ]}>
              {product.category_name}
            </Text>
          )}
        </View>
        <View style={[styles.flexRow]}>
        <Text style={(product?.quantity === 0 ? styles.textRed : product?.quantity <= product?.min_quantity ? styles.textYelow : styles.textGreen)}>
          Qtd: {product.quantity} {product.unit_type}
        </Text>
        <View style={[styles.flexRow]}>
        <Text> Válido até: </Text>
        <Text style={corDaValidade(product.expiration_date)}>
          {product?.expiration_date ? ` ${product.expiration_date} `: 'indefinido '}
        </Text>
        </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  body: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
  },
  meta: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
    width: 250,
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryTag: {
    fontSize: 11,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
    overflow: 'hidden',
  },
  textGreen: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  textYelow: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#f79901',
  },
    textRed: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#e22828',
  },
});

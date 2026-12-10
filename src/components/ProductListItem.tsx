import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Product } from '../models/product';
import { Category } from '../models/category';

type Props = {
  product: Product;
  category?: Category;
  onPress: (product: Product) => void;
};

// Calcula a cor do texto da validade com base nos dias restantes.
// Verde: ainda tem mais de 8 dias. Amarelo: vence em até 8 dias.
// Vermelho: já venceu. Sem data: sem cor (undefined).
function getValidityColor(expiration_date?: string) {
  if (!expiration_date) return undefined;
  const [year, month, day] = expiration_date.split('-').map(Number);
  const validity = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((validity.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) return styles.textRed;   // já venceu
  if (days <= 8) return styles.textYelow; // vence em até 8 dias
  return styles.textGreen; // ainda tem prazo
}

export function ProductListItem({ product, category, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.item} onPress={() => onPress(product)}>
      <View style={styles.body}>
        <Text style={styles.name}>{product.name}</Text>
        <View style={[styles.flexRow,]}>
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
          <Text style={[ styles.maxWidth1, (product?.quantity === 0 ? styles.textRed : product?.quantity <= product?.min_quantity ? styles.textYelow : styles.textGreen)]}>
            Qtd: {product.quantity} {product.unit_type}
          </Text>
          <View style={[styles.flexRow]}>
            <Text> Válido até: </Text>
            <Text style={getValidityColor(product.expiration_date)}>
              {product?.expiration_date ? ` ${product.expiration_date} ` : 'indefinido '}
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
    borderBottomWidth: 2,
    borderBottomColor: '#d7d7d7',
  },
  body: {
    flex: 1,
  },
  name: {
    fontSize: 17,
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
    maxWidth: 100,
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
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  textYelow: {
    fontWeight: 'bold',
    color: '#f79901',
  },
  textRed: {
    fontWeight: 'bold',
    color: '#e22828',
  },
  maxWidth1: {
    maxWidth: 175,
  },
});

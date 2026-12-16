// ============================================================
// Rota: Home ("/" — tela inicial, FORA das abas)
//
// É a primeira tela do app e o destino do botão ⌂ das abas.
// Papel: resumo do estoque, alertas de validade, últimas
// movimentações e instruções rápidas.
//
// De onde vêm os dados:
// - produtos e categorias já vivem nos contexts (sempre
//   atualizados: cada create/update dispara refresh());
// - movimentações são lidas do banco a cada render — barato
//   neste app local, e sempre em dia, porque cada movimentação
//   também atualiza o produto, e o refresh() dos produtos
//   re-renderiza esta tela.
// ============================================================

import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useProducts } from '@/hooks/productsContext';
import { useCategories } from '@/hooks/categoriesContext';
import { movementsRepository } from '@/repositories/movementsRepository';
import { colors, spacing, globalStyles } from '@/styles/global';

// Janela (em dias) para considerar um produto "próximo do
// vencimento". Produtos já vencidos também entram na lista.
// Ajuste aqui se quiser uma janela maior (15, 30...).
const EXPIRATION_WINDOW_DAYS = 7;

// ------------------------------------------------------------
// Datas guardadas como texto "YYYY-MM-DD" (formato do banco).
//
// Comparar essas strings com < / > funciona como data, porque
// a ordem alfabética do formato ISO é a mesma ordem
// cronológica — e assim escapamos das armadilhas de fuso
// horário do new Date() (o mesmo cuidado do migration).
// ------------------------------------------------------------
function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function addDaysISO(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`); // meia-noite UTC
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split('T')[0];
}

/** Dias restantes até a data. Negativo = já venceu. */
function daysUntil(isoDate: string): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const today = new Date(`${todayISO()}T00:00:00Z`).getTime();
  const target = new Date(`${isoDate}T00:00:00Z`).getTime();
  return Math.round((target - today) / msPerDay);
}

/** "2026-12-20" → "20/12/2026" (só reordena o texto). */
function formatDateBR(isoDate?: string): string {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

/** ISO UTC → "15/12/2026 14:30" no fuso local do aparelho. */
function formatMovementDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso); // aqui sim converte UTC → local
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

export default function HomeScreen() {
  const { products } = useProducts();
  const { categories } = useCategories();

  // ============ Resumo ============
  // Derivados da lista que já está no context — sem SQL novo.
  const outOfStock = products.filter((p) => p.quantity === 0);
  const lowStock = products.filter((p) => {
    const min = p.min_quantity ?? 0;
    return p.quantity > 0 && min > 0 && p.quantity <= min;
  });

  // ============ Vencendo em breve ============
  // Tudo com validade até hoje + janela (inclui os vencidos).
  // Ordena pela data mais urgente primeiro.
  const expiring = products
    .filter(
      (p) =>
        p.expiration_date &&
        p.expiration_date <= addDaysISO(todayISO(), EXPIRATION_WINDOW_DAYS)
    )
    .sort((a, b) =>
      (a.expiration_date ?? '') < (b.expiration_date ?? '') ? -1 : 1
    );

  // ============ Últimas movimentações ============
  // Lidas do banco a cada render (barato: exibimos só 5).
  // Alternativa: um listRecent(limit) com LIMIT no SQL —
  // vale a pena se a tabela de movimentações crescer muito.
  const recentMovements = movementsRepository.listAll().slice(0, 5);

  // Mapa id → produto: evita buscar no banco para cada linha
  // (nome e unidade da movimentação vêm daqui).
  const productsById = new Map(products.map((p) => [p.id, p]));

  return (
    <View style={[globalStyles.screen, { paddingBottom: 50 }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(tabs)/inventory')}>
          <Text style={styles.editText}>Inventário</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/(tabs)/categories')}>
          <Text style={styles.editText}>Categorias</Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        {/* ============ 1. Resumo ============ */}
        <Text style={styles.sectionTitle}>Resumo</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {products.length}
            </Text>
            <Text style={styles.statLabel}>produtos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.error }]}>
              {outOfStock.length}
            </Text>
            <Text style={styles.statLabel}>zerados</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.warning }]}>
              {lowStock.length}
            </Text>
            <Text style={styles.statLabel}>estoque baixo</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {categories.length}
            </Text>
            <Text style={styles.statLabel}>categorias</Text>
          </View>
        </View>

        {/* ============ 2. Vencendo em breve ============ */}
        <Text style={styles.sectionTitle}>
          Vencendo em breve ({EXPIRATION_WINDOW_DAYS} dias)
        </Text>
        <View style={[globalStyles.card, styles.sectionCard]}>
          {expiring.length === 0 ? (
            <Text style={styles.emptyText}>
              Nenhum produto vencendo nos próximos {EXPIRATION_WINDOW_DAYS} dias.
            </Text>
          ) : (
            expiring.map((p) => {
              const days = daysUntil(p.expiration_date!);
              return (
                <View key={String(p.id)} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{p.name}</Text>
                    <Text style={styles.itemSub}>
                      Validade: {formatDateBR(p.expiration_date)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.badge,
                      { color: days < 0 ? colors.error : colors.warning },
                    ]}
                  >
                    {days < 0
                      ? 'vencido'
                      : days === 0
                        ? 'vence hoje'
                        : `${days} dia(s)`}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* ============ 3. Últimas movimentações ============ */}
        <Text style={styles.sectionTitle}>Últimas movimentações</Text>
        <View style={[globalStyles.card, styles.sectionCard]}>
          {recentMovements.length === 0 ? (
            <Text style={styles.emptyText}>
              Nenhuma movimentação registrada ainda.
            </Text>
          ) : (
            recentMovements.map((m) => {
              const product = productsById.get(m.product_id);
              const isEntry = m.type === 'in';
              return (
                <View key={String(m.id)} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>
                      {product?.name ?? 'Produto removido'}
                    </Text>
                    <Text style={styles.itemSub}>
                      {formatMovementDate(m.created_at)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.movementQty,
                      { color: isEntry ? colors.success : colors.error },
                    ]}
                  >
                    {isEntry ? '+' : '-'}
                    {m.quantity} {product?.unit_type ?? ''}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* ============ 4. Como funciona ============ */}
        <Text style={styles.sectionTitle}>Como funciona</Text>
        <View style={[globalStyles.card, styles.sectionCard]}>
          <Text style={styles.stepText}>
            1. No Inventário, toque em &quot;Escanear&quot; para ler um código de
            barras — se o produto não existir, ele é criado.
          </Text>
          <Text style={styles.stepText}>
            2. Na tela do produto, registre entradas e saídas informando a
            quantidade.
          </Text>
          <Text style={styles.stepText}>
            3. Volte aqui para acompanhar o resumo, os vencimentos e as
            últimas movimentações.
          </Text>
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
  editText: { color: colors.primary, fontSize: 16 },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginHorizontal: spacing.m,
    marginTop: spacing.m,
    marginBottom: spacing.s,
  },
  sectionCard: { marginHorizontal: spacing.m },

  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.s,
    marginHorizontal: spacing.m,
  },
  statCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.m,
    width: '48%',
    alignItems: 'center',
  },
  statValue: { fontSize: 24, fontWeight: 'bold' },
  statLabel: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },

  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  itemName: { fontSize: 15, fontWeight: '600', color: colors.text },
  itemSub: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  badge: { fontSize: 13, fontWeight: '700', marginLeft: spacing.s },
  movementQty: { fontSize: 15, fontWeight: '700', marginLeft: spacing.s },

  emptyText: { fontSize: 14, color: colors.textSecondary },
  stepText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: spacing.s,
  },
});

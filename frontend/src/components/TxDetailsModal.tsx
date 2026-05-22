import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { BlurView } from 'expo-blur';
import { X, Trash2, Pencil } from './SmoothIcons';
import { formatMoney } from '../utils';
import { Transaction, Account, Category } from '../storage';
import { useTheme } from '../ThemeContext';
import { FONT, RADIUS, SPACE } from '../theme';
import IconCircle from './IconCircle';

interface Props {
  visible: boolean;
  transaction: Transaction | null;
  account: Account | null;
  category: Category | null;
  currencySymbol: string;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TxDetailsModal({ visible, transaction, account, category, currencySymbol, onClose, onEdit, onDelete }: Props) {
  const { colors, isDark } = useTheme();

  if (!transaction) return null;

  const isExp = transaction.type === 'expense';
  const isInc = transaction.type === 'income';
  const color = isExp ? colors.red : isInc ? colors.income : colors.primary;

  const d = new Date(transaction.date);
  const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' });
  const timeStr = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <BlurView intensity={20} tint="dark" style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        
        <View style={styles.card}>
          {/* Top Half */}
          <View style={[styles.topHalf, { backgroundColor: color }]}>
            <View style={styles.header}>
              <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.8}>
                <X color="#fff" size={24} />
              </TouchableOpacity>
              <View style={styles.headerRight}>
                <TouchableOpacity onPress={onDelete} style={styles.iconBtn} activeOpacity={0.8}>
                  <Trash2 color="#fff" size={20} />
                </TouchableOpacity>
                <TouchableOpacity onPress={onEdit} style={[styles.iconBtn, { marginLeft: 8 }]} activeOpacity={0.8}>
                  <Pencil color="#fff" size={20} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.amountContainer}>
              <Text style={styles.typeLabel}>{transaction.type.toUpperCase()}</Text>
              <Text style={styles.amountText} numberOfLines={1}>
                {formatMoney(currencySymbol, transaction.amount, isExp || isInc)}
              </Text>
            </View>

            <Text style={styles.dateText}>{`${dateStr} ${timeStr}`}</Text>
          </View>

          {/* Bottom Half */}
          <View style={[styles.bottomHalf, { backgroundColor: isDark ? '#2A2A2A' : '#4A4A4A' }]}>
            
            {account && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Account</Text>
                <View style={[styles.pill, { borderColor: '#A3A3A3' }]}>
                  <IconCircle iconKey={account.iconKey} size={28} color="#fff" bg="rgba(255,255,255,0.2)" iconSize={14} />
                  <Text style={styles.pillText}>{account.name}</Text>
                </View>
              </View>
            )}

            {category && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Category</Text>
                <View style={[styles.pill, { borderColor: '#A3A3A3' }]}>
                  <IconCircle iconKey={category.iconKey} size={28} color="#fff" bg="rgba(255,255,255,0.2)" iconSize={14} />
                  <Text style={styles.pillText}>{category.name}</Text>
                </View>
              </View>
            )}

            {transaction.note ? (
              <Text style={styles.noteText}>{transaction.note}</Text>
            ) : null}

          </View>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACE.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  topHalf: {
    padding: SPACE.lg,
    paddingTop: SPACE.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACE.xl,
  },
  headerRight: {
    flexDirection: 'row',
  },
  iconBtn: {
    padding: 4,
  },
  amountContainer: {
    alignItems: 'center',
    marginBottom: SPACE.xl,
  },
  typeLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    ...FONT.bold,
    letterSpacing: 1,
    marginBottom: 8,
  },
  amountText: {
    color: '#fff',
    fontSize: 42,
    ...FONT.headingBold,
  },
  dateText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    ...FONT.semibold,
    textAlign: 'right',
  },
  bottomHalf: {
    padding: SPACE.xl,
    alignItems: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACE.lg,
    width: '100%',
    justifyContent: 'center',
  },
  detailLabel: {
    color: '#E5E5E5',
    fontSize: 16,
    ...FONT.semibold,
    marginRight: SPACE.lg,
    width: 80,
    textAlign: 'right',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 4,
    paddingRight: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  pillText: {
    color: '#fff',
    fontSize: 15,
    ...FONT.semibold,
    marginLeft: 8,
  },
  noteText: {
    color: '#E5E5E5',
    fontSize: 16,
    ...FONT.semibold,
    marginTop: SPACE.md,
    textAlign: 'center',
  },
});

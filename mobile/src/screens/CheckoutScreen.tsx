import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';

interface CartItem {
  productId: number;
  product: any;
  quantity: number;
}

const CheckoutScreen: React.FC = ({ navigation, route }: any) => {
  const { cart: cartFromRoute, total } = route.params;
  const { user } = useAuth();
  
  const [cart, setCart] = useState<CartItem[]>(cartFromRoute || []);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    shippingName: (user as any)?.fullName || '',
    shippingPhone: (user as any)?.phone || '',
    shippingAddress: (user as any)?.address || '',
    notes: ''
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const handlePlaceOrder = async () => {
    // Validation
    if (!formData.shippingName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên người nhận');
      return;
    }
    if (!formData.shippingPhone.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại');
      return;
    }
    if (!formData.shippingAddress.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ giao hàng');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Lỗi', 'Giỏ hàng trống');
      return;
    }

    try {
      setLoading(true);

      // Chuẩn bị items cho API
      const items = cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }));

      console.log('Creating order with:', {
        items,
        shippingName: formData.shippingName.trim(),
        shippingPhone: formData.shippingPhone.trim(),
        shippingAddress: formData.shippingAddress.trim()
      });

      // Tạo order
      const response = await api.post('/orders', {
        items,
        shippingName: formData.shippingName.trim(),
        shippingPhone: formData.shippingPhone.trim(),
        shippingAddress: formData.shippingAddress.trim(),
        notes: formData.notes.trim() || undefined
      });

      await AsyncStorage.removeItem('cart');
      Alert.alert(
        'Thành công',
        'Đơn hàng của bạn đã được đặt thành công!',
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [
                  { name: 'Main', params: { screen: 'Orders' } }
                ]
              });
            }
          }
        ]
      );

    } catch (error: any) {
      console.error('❌ Create order/payment error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        code: error.code
      });
      
      let errorMessage = 'Đã có lỗi xảy ra';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      } else if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.';
      }
      
      Alert.alert('Lỗi', errorMessage);
    } finally {
      setLoading(false);
    }
  };


  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Thanh toán</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
            {/* Order Summary */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Đơn hàng của bạn</Text>
              {cart.map((item) => {
                const price = item.product.discount
                  ? item.product.price * (1 - item.product.discount / 100)
                  : item.product.price;
                const itemTotal = price * item.quantity;

                return (
                  <View key={item.productId} style={styles.orderItem}>
                    <Text style={styles.orderItemName} numberOfLines={1}>
                      {item.product.name}
                    </Text>
                    <Text style={styles.orderItemQuantity}>
                      x{item.quantity}
                    </Text>
                    <Text style={styles.orderItemPrice}>
                      {formatPrice(itemTotal)}
                    </Text>
                  </View>
                );
              })}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Tổng cộng:</Text>
                <Text style={styles.totalAmount}>{formatPrice(total)}</Text>
              </View>
            </View>

            {/* Shipping Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Thông tin giao hàng</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Họ và tên người nhận *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.shippingName}
                  onChangeText={(text) => setFormData({ ...formData, shippingName: text })}
                  placeholder="Nhập họ và tên"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Số điện thoại *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.shippingPhone}
                  onChangeText={(text) => setFormData({ ...formData, shippingPhone: text })}
                  placeholder="Nhập số điện thoại"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Địa chỉ giao hàng *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.shippingAddress}
                  onChangeText={(text) => setFormData({ ...formData, shippingAddress: text })}
                  placeholder="Nhập địa chỉ giao hàng"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Ghi chú (tùy chọn)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => setFormData({ ...formData, notes: text })}
                  placeholder="Ghi chú cho đơn hàng"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={2}
                />
              </View>
            </View>


            {/* Footer with Place Order Button */}
            <View style={styles.footer}>
              <View style={styles.footerTotal}>
                <Text style={styles.footerTotalLabel}>Tổng thanh toán:</Text>
                <Text style={styles.footerTotalAmount}>{formatPrice(total)}</Text>
              </View>
              <TouchableOpacity
                style={[styles.placeOrderButton, loading && styles.placeOrderButtonDisabled]}
                onPress={handlePlaceOrder}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.placeOrderButtonText}>Đặt hàng</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff'
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  backButton: {
    padding: 5
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  placeholder: {
    width: 34
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    padding: 15
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  orderItemName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginRight: 10
  },
  orderItemQuantity: {
    fontSize: 14,
    color: '#666',
    marginRight: 10
  },
  orderItemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF'
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#eee'
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333'
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF3B30'
  },
  inputGroup: {
    marginBottom: 15
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top'
  },
  footer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  footerTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  footerTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333'
  },
  footerTotalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF3B30'
  },
  placeOrderButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  placeOrderButtonDisabled: {
    backgroundColor: '#ccc'
  },
  placeOrderButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
});

export default CheckoutScreen;

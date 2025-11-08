import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  SafeAreaView
} from 'react-native';
import api from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  discount?: number;
  stock: number;
  brand: string;
  model: string;
  images: string[];
  Category?: {
    id: number;
    name: string;
  };
}

const ProductDetailScreen: React.FC = ({ route, navigation }: any) => {
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      const response = await api.get(`/products/${productId}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Error loading product:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    try {
      const cartJson = await AsyncStorage.getItem('cart');
      const cart = cartJson ? JSON.parse(cartJson) : [];
      
      const existingItem = cart.find((item: any) => item.productId === product?.id);
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.push({
          productId: product?.id,
          product: product,
          quantity: quantity
        });
      }
      
      await AsyncStorage.setItem('cart', JSON.stringify(cart));
      Alert.alert('Thành công', 'Đã thêm vào giỏ hàng');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể thêm vào giỏ hàng');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const calculatePrice = (price: number, discount?: number) => {
    if (discount && discount > 0) {
      return price * (1 - discount / 100);
    }
    return price;
  };

  if (loading || !product) {
    return (
      <View style={styles.container}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.container}>
        {product.images && product.images.length > 0 && (
          <Image
            source={{ uri: product.images[0] }}
            style={styles.productImage}
            resizeMode="cover"
          />
        )}

        <View style={styles.content}>
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.name}>{product.name}</Text>
          
          <View style={styles.priceContainer}>
            {product.discount && product.discount > 0 ? (
              <>
                <Text style={styles.originalPrice}>
                  {formatPrice(product.price)}
                </Text>
                <Text style={styles.salePrice}>
                  {formatPrice(calculatePrice(product.price, product.discount))}
                </Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{product.discount}%</Text>
                </View>
              </>
            ) : (
              <Text style={styles.price}>{formatPrice(product.price)}</Text>
            )}
          </View>

          {product.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Mô tả</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Thông tin</Text>
            <Text style={styles.infoText}>Thương hiệu: {product.brand}</Text>
            <Text style={styles.infoText}>Model: {product.model}</Text>
            <Text style={styles.infoText}>Tồn kho: {product.stock} sản phẩm</Text>
          </View>

          <View style={styles.quantityContainer}>
            <Text style={styles.quantityLabel}>Số lượng:</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.addToCartButton, product.stock === 0 && styles.disabledButton]}
            onPress={addToCart}
            disabled={product.stock === 0}
          >
            <Text style={styles.addToCartText}>
              {product.stock === 0 ? 'Hết hàng' : 'Thêm vào giỏ hàng'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  productImage: {
    width: '100%',
    height: 400,
    backgroundColor: '#f0f0f0'
  },
  content: {
    padding: 20
  },
  brand: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 5
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap'
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF'
  },
  originalPrice: {
    fontSize: 18,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 10
  },
  salePrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF3B30',
    marginRight: 10
  },
  discountBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4
  },
  discountText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  section: {
    marginBottom: 20
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24
  },
  infoText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee'
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333'
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  quantityButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8
  },
  quantityButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  quantityValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 20,
    color: '#333'
  },
  addToCartButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    padding: 18,
    alignItems: 'center'
  },
  disabledButton: {
    backgroundColor: '#ccc'
  },
  addToCartText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  }
});

export default ProductDetailScreen;


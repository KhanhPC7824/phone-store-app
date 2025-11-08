import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  FlatList,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../config/api';

interface Product {
  id: number;
  name: string;
  price: number;
  discount?: number;
  images: string[];
  brand: string;
}

interface Category {
  id: number;
  name: string;
  image?: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HomeScreen: React.FC = ({ navigation }: any) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const bannerFlatListRef = useRef<FlatList>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);

  // Danh sách các brand với logo images
  const brands = [
    { id: 'all', name: 'Tất cả', logo: null }, // Không có logo cho "Tất cả"
    { id: 'Apple', name: 'iPhone', logo: 'https://pngimg.com/uploads/apple_logo/apple_logo_PNG19674.png' },
    { id: 'Samsung', name: 'Samsung', logo: 'https://www.freepnglogos.com/uploads/original-samsung-logo-10.png' },
    { id: 'Xiaomi', name: 'Xiaomi', logo: 'https://logos-world.net/wp-content/uploads/2021/04/Xiaomi-Logo.png' },
    { id: 'OPPO', name: 'OPPO', logo: 'https://pluspng.com/img-png/oppo-logo-png-img-oppo-logo-in-svg-vector-or-png-file-format-logo-wine-3000x2000.png' },
    { id: 'Realme', name: 'Realme', logo: 'https://vectorseek.com/wp-content/uploads/2021/01/Realme-Logo-Vector.png' }
  ];

  // Banner data - có thể lấy từ API hoặc dùng dữ liệu tĩnh
  const banners = [
    {
      id: 1,
      image: 'https://top3.vn/uploads/source/SaSan/elm-co-khi/cover-baner-web.jpg',
      //title: 'Khuyến mãi đặc biệt',
      //subtitle: 'Giảm giá lên đến 50%'
    },
    {
      id: 2,
      image: 'https://img.pikbest.com/origin/09/02/27/66fpIkbEsTDXY.jpg!w700wp',
      //title: 'Sản phẩm mới',
      //subtitle: 'iPhone 15 Pro Max - Đặt trước ngay'
    },
    {
      id: 3,
      image: 'https://bizweb.dktcdn.net/100/082/575/files/bang-ron-khai-truong-1.jpg?v=1679911373092',
      //title: 'Samsung Galaxy S24',
      //subtitle: 'Trải nghiệm công nghệ AI'
    },
    {
      id: 4,
      image: 'https://tintuc.dienthoaigiakho.vn/wp-content/uploads/2021/03/flashsaleArtboard-1@4x-100-scaled.jpg',
      //title: 'Samsung Galaxy S24',
      //subtitle: 'Trải nghiệm công nghệ AI'
    }
  ];

  useEffect(() => {
    loadProducts();
    loadCartCount();
  }, [selectedBrand]); // Reload khi brand thay đổi

  // Auto scroll banner - tách riêng useEffect để không bị restart
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    // Đợi một chút để FlatList render xong trước khi bắt đầu auto-scroll
    const startTimeout = setTimeout(() => {
      interval = setInterval(() => {
        setCurrentBannerIndex((prevIndex) => {
          const nextIndex = (prevIndex + 1) % banners.length;
          
          // Scroll to next index
          bannerFlatListRef.current?.scrollToIndex({
            index: nextIndex,
            animated: true
          });
          
          return nextIndex;
        });
      }, 2000);
    }, 1000); // Đợi 1s để FlatList render xong

    return () => {
      clearTimeout(startTimeout);
      if (interval) {
        clearInterval(interval);
      }
    };
  }, []); // Chỉ chạy một lần khi component mount

  useFocusEffect(
    React.useCallback(() => {
      loadCartCount();
    }, [])
  );

  const loadCartCount = async () => {
    try {
      const cartJson = await AsyncStorage.getItem('cart');
      if (cartJson) {
        const cart = JSON.parse(cartJson);
        const totalItems = cart.reduce((sum: number, item: any) => sum + item.quantity, 0);
        setCartCount(totalItems);
      } else {
        setCartCount(0);
      }
    } catch (error) {
      console.error('Error loading cart count:', error);
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params: any = {
        limit: 10,
        status: 'active'
      };
      
      // Thêm brand filter nếu có brand được chọn
      if (selectedBrand && selectedBrand !== 'all') {
        params.brand = selectedBrand;
      }
      
      const response = await api.get('/products', { params });
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
    loadCartCount();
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

  const onBannerScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentBannerIndex(index);
  };

  const handleBrandSelect = (brandId: string) => {
    setSelectedBrand(brandId === 'all' ? null : brandId);
  };

  const renderBanner = ({ item }: { item: typeof banners[0] }) => (
    <TouchableOpacity
      style={styles.bannerItem}
      onPress={() => navigation.navigate('Products')}
      activeOpacity={0.9}
    >
      <Image
        source={{ uri: item.image }}
        style={styles.bannerImage}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header Panel */}
        <View style={styles.headerPanel}>
          <View style={styles.headerTop}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>📱</Text>
              <Text style={styles.logoTitle}>Sang Mobile</Text>
            </View>
            <TouchableOpacity
              style={styles.cartIconContainer}
              onPress={() => navigation.navigate('Cart')}
            >
              <Ionicons name="cart-outline" size={24} color="#333" />
              {cartCount > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>
                    {cartCount > 99 ? '99+' : cartCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Banner Slider - Thay thế Categories Slider */}
        <View style={styles.bannerContainer}>
          <FlatList
            ref={bannerFlatListRef}
            data={banners}
            renderItem={renderBanner}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onBannerScroll}
            getItemLayout={(data, index) => ({
              length: SCREEN_WIDTH,
              offset: SCREEN_WIDTH * index,
              index,
            })}
            onScrollToIndexFailed={(info) => {
              // Fallback khi scrollToIndex fail
              const wait = new Promise(resolve => setTimeout(resolve, 500));
              wait.then(() => {
                bannerFlatListRef.current?.scrollToIndex({
                  index: info.index,
                  animated: true
                });
              });
            }}
          />
          
          {/* Pagination Dots */}
          <View style={styles.paginationContainer}>
            {banners.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  currentBannerIndex === index && styles.paginationDotActive
                ]}
              />
            ))}
          </View>
        </View>

        {/* Brand Filter Section */}
        <View style={styles.brandSection}>
          <Text style={styles.brandSectionTitle}>Chọn thương hiệu</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.brandsContainer}
          >
            {brands.map((brand) => (
              <TouchableOpacity
                key={brand.id}
                style={[
                  styles.brandButton,
                  selectedBrand === brand.id || (brand.id === 'all' && selectedBrand === null) 
                    ? styles.brandButtonActive 
                    : null
                ]}
                onPress={() => handleBrandSelect(brand.id)}
              >
                {brand.logo ? (
                  <Image
                    source={{ uri: brand.logo }}
                    style={styles.brandLogo}
                    resizeMode="contain"
                  />
                ) : (
                  <Ionicons
                    name="grid-outline"
                    size={20}
                    color={
                      selectedBrand === brand.id || (brand.id === 'all' && selectedBrand === null)
                        ? '#fff'
                        : '#666'
                    }
                    style={styles.brandIcon}
                  />
                )}
                <Text
                  style={[
                    styles.brandButtonText,
                    selectedBrand === brand.id || (brand.id === 'all' && selectedBrand === null)
                      ? styles.brandButtonTextActive
                      : null
                  ]}
                >
                  {brand.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Section Title */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {selectedBrand && selectedBrand !== 'all' 
              ? `Sản phẩm ${brands.find(b => b.id === selectedBrand)?.name}` 
              : 'Sản phẩm nổi bật'}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Products')}>
            <Text style={styles.seeAllText}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>

        {/* Products Grid */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Đang tải...</Text>
          </View>
        ) : (
          <View style={styles.productsGrid}>
            {products.map((product) => (
              <TouchableOpacity
                key={product.id}
                style={styles.productCard}
                onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
              >
                {product.images && product.images.length > 0 ? (
                  <Image
                    source={{ 
                      uri: product.images[0],
                      cache: 'reload'
                    }}
                    style={styles.productImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.placeholderImage}>
                    <Text>No Image</Text>
                  </View>
                )}
                
                {product.discount && product.discount > 0 && (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{product.discount}%</Text>
                  </View>
                )}

                <View style={styles.productInfo}>
                  <Text style={styles.productBrand}>{product.brand}</Text>
                  <Text style={styles.productName} numberOfLines={2}>
                    {product.name}
                  </Text>
                  
                  <View style={styles.priceContainer}>
                    {product.discount && product.discount > 0 ? (
                      <>
                        <Text style={styles.originalPrice}>
                          {formatPrice(product.price)}
                        </Text>
                        <Text style={styles.salePrice}>
                          {formatPrice(calculatePrice(product.price, product.discount))}
                        </Text>
                      </>
                    ) : (
                      <Text style={styles.price}>{formatPrice(product.price)}</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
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
  headerPanel: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  logoText: {
    fontSize: 28,
    marginRight: 10
  },
  logoTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333'
  },
  cartIconContainer: {
    position: 'relative',
    padding: 5
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  section: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    marginTop: 5
  },
  categoriesContainer: {
    paddingHorizontal: 15,
    gap: 15
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 15
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  categoryIconText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF'
  },
  categoryName: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    maxWidth: 60
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    marginTop: 5
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  seeAllText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600'
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center'
  },
  loadingText: {
    fontSize: 16,
    color: '#666'
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    justifyContent: 'space-between',
    backgroundColor: '#fff'
  },
  productCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative'
  },
  productImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0'
  },
  placeholderImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center'
  },
  discountBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FF3B30',
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 4,
    zIndex: 1
  },
  discountText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  productInfo: {
    padding: 10
  },
  productBrand: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 5
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF'
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through'
  },
  salePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF3B30'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center'
  },
  bannerContainer: {
    width: '100%',
    height: 200,
    backgroundColor: '#fff',
    marginTop: 5,
    position: 'relative'
  },
  bannerItem: {
    width: SCREEN_WIDTH,
    height: 200,
    position: 'relative'
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0'
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
    paddingBottom: 25
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5
  },
  bannerSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)'
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: '#fff'
  },
  brandSection: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    marginTop: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  brandSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    paddingHorizontal: 20,
    marginBottom: 12
  },
  brandsContainer: {
    paddingHorizontal: 15,
    gap: 10
  },
  brandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  brandButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF'
  },
  brandIcon: {
    width: 20, // Adjust size as needed
    height: 20, // Adjust size as needed
    marginRight: 6
  },
  brandButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333'
  },
  brandButtonTextActive: {
    color: '#fff',
    fontWeight: '600'
  },
  brandLogo: {
    width: 24,
    height: 24,
    marginRight: 6
  }
});

export default HomeScreen;


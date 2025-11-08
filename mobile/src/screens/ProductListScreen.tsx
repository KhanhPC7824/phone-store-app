import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../config/api';

interface Product {
  id: number;
  name: string;
  price: number;
  discount?: number;
  images: string[];
  brand: string;
  Category?: {
    id: number;
    name: string;
  };
}

const ProductListScreen: React.FC = ({ navigation, route }: any) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  
  // Bỏ phần lấy categoryId
  // const categoryId = route.params?.categoryId;
  // const categoryName = route.params?.categoryName;

  const isFirstMount = useRef(true);

  // Load products lần đầu khi component mount
  useEffect(() => {
    loadProducts();
    isFirstMount.current = false;
  }, []);

  // Reload khi search thay đổi (không chạy lần đầu)
  useEffect(() => {
    if (!isFirstMount.current) {
      // Delay nhỏ để debounce
      const timeoutId = setTimeout(() => {
        setPage(1);
        setProducts([]);
        loadProducts();
      }, 300);
      
      return () => clearTimeout(timeoutId);
    }
  }, [search]);

  // Load more khi page thay đổi
  useEffect(() => {
    if (page > 1 && hasMore && !loadingMore) {
      loadMoreProducts();
    }
  }, [page]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: 1,
        limit: 20,
        search,
        status: 'active'
      };
      
      // Bỏ phần filter theo categoryId
      // if (categoryId) {
      //   params.categoryId = categoryId;
      // }
      
      const response = await api.get('/products', { params });
      
      const productList = response.data.products || [];
      setProducts(productList);
      setHasMore(productList.length === 20);
      setPage(1);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMoreProducts = async () => {
    if (loadingMore) return;
    
    try {
      setLoadingMore(true);
      const params: any = {
        page,
        limit: 20,
        search,
        status: 'active'
      };
      
      // Bỏ phần filter theo categoryId
      // if (categoryId) {
      //   params.categoryId = categoryId;
      // }
      
      const response = await api.get('/products', { params });
      
      const productList = response.data.products || [];
      if (productList.length > 0) {
        setProducts([...products, ...productList]);
        setHasMore(productList.length === 20);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error loading more products:', error);
      setHasMore(false);
    } finally {
      setLoadingMore(false);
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

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
    >
      {item.images && item.images.length > 0 ? (
        <Image
          source={{ 
            uri: item.images[0],
            cache: 'reload'
          }}
          style={styles.productImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholderImage}>
          <Text style={styles.placeholderText}>No Image</Text>
        </View>
      )}
      
      <View style={styles.productInfo}>
        <Text style={styles.productBrand}>{item.brand}</Text>
        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>
        
        <View style={styles.priceContainer}>
          {item.discount && item.discount > 0 ? (
            <>
              <Text style={styles.originalPrice}>
                {formatPrice(item.price)}
              </Text>
              <Text style={styles.salePrice}>
                {formatPrice(calculatePrice(item.price, item.discount))}
              </Text>
            </>
          ) : (
            <Text style={styles.price}>{formatPrice(item.price)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#007AFF" />
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.emptyText}>Đang tải sản phẩm...</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          {/* {categoryName 
            ? `Không có sản phẩm nào trong danh mục "${categoryName}"` 
            : 'Không tìm thấy sản phẩm nào'} */}
          Không tìm thấy sản phẩm nào
        </Text>
        <Text style={styles.emptySubtext}>
          {search ? 'Thử tìm kiếm với từ khóa khác' : 'Vui lòng thử lại sau'}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Bỏ phần categoryHeader */}
        {/* {categoryName && ... } */}

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Tất cả sản phẩm</Text>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm sản phẩm..."
            placeholderTextColor="#999"
            value={search}
            onChangeText={(text) => {
              setSearch(text);
              setPage(1);
              setProducts([]);
            }}
          />
        </View>

        {loading && products.length === 0 ? (
          renderEmpty()
        ) : (
          <FlatList
            data={products}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={[
              styles.listContent,
              products.length === 0 && styles.emptyListContent
            ]}
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={renderFooter}
            onEndReached={() => {
              if (hasMore && !loadingMore) {
                setPage(page + 1);
              }
            }}
            onEndReachedThreshold={0.5}
          />
        )}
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
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingTop: 5,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  searchIcon: {
    marginRight: 10,
    marginLeft: 5
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    padding: 12,
    paddingLeft: 15,
    fontSize: 16,
    color: '#333'
  },
  listContent: {
    padding: 10
  },
  emptyListContent: {
    flexGrow: 1
  },
  row: {
    justifyContent: 'space-between'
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
    elevation: 3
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
  placeholderText: {
    color: '#999',
    fontSize: 14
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
    flexWrap: 'wrap'
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF'
  },
  originalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 5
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
    padding: 40
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 20,
    textAlign: 'center'
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
    textAlign: 'center'
  },
  footerLoader: {
    padding: 20,
    alignItems: 'center'
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  backButton: {
    padding: 5
  },
  categoryHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center'
  },
  placeholder: {
    width: 34
  }
});

export default ProductListScreen;


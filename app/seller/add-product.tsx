import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, TextInput, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { productService } from '../services/productService';
import { useAuth } from '../context/AuthContext';

export default function AddProductScreen() {
  const router = useRouter();
  const { token } = useAuth();
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [weight, setWeight] = useState('');
  const [description, setDescription] = useState('');
  const [inStock, setInStock] = useState(true);

  const handleSubmit = async () => {
    try {
      const payload = {
        title: productName,
        price: Number(price),
        description: description || 'No description',
        image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60', // Mock image
        shop: '663a152dfa52b12e34509999', // Dummy ObjectId for validation bypass if needed, real app would get from token/context
        stock: inStock ? 100 : 0,
        category: 'General'
      };
      
      const response = await productService.createProduct(payload, token);
      console.log('Product created:', response);
      if (Platform.OS === 'web') {
        window.alert('Product created successfully');
      } else {
        Alert.alert('Success', 'Product created successfully');
      }
      router.back();
    } catch (error) {
      console.error('Failed to create product:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to create product');
      } else {
        Alert.alert('Error', 'Failed to create product');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="close" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Listing</Text>
        <TouchableOpacity onPress={handleSubmit}>
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Image Upload Mock */}
        <TouchableOpacity style={styles.imageUpload}>
          <Ionicons name="camera" size={40} color="#888" />
          <Text style={styles.uploadText}>Add Product Photo</Text>
        </TouchableOpacity>

        {/* Form Fields */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Product Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Farm Fresh Tomatoes"
            value={productName}
            onChangeText={setProductName}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Price (₹ or $)</Text>
            <TextInput
              style={styles.input}
              placeholder="1.50"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Weight / Unit</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 500g"
              value={weight}
              onChangeText={setWeight}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe the product, freshness, sourcing..."
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.label}>In Stock</Text>
            <Text style={styles.subLabel}>Available for 10-min delivery</Text>
          </View>
          <Switch
            value={inStock}
            onValueChange={setInStock}
            trackColor={{ false: '#E0E0E0', true: '#E5F6EB' }}
            thumbColor={inStock ? '#0C831F' : '#FFF'}
          />
        </View>

        <TouchableOpacity style={styles.publishBtn} onPress={handleSubmit}>
          <Text style={styles.publishBtnText}>Publish Listing</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0C831F',
  },
  scrollContent: {
    padding: 16,
  },
  imageUpload: {
    height: 150,
    backgroundColor: '#FFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    marginBottom: 24,
  },
  uploadText: {
    color: '#888',
    marginTop: 8,
    fontWeight: '500',
  },
  formGroup: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 24,
  },
  subLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  publishBtn: {
    backgroundColor: '#0C831F',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  publishBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

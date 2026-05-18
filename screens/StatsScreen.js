import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function StatsScreen({ navigation }) {
  const [stats, setStats] = useState([]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const storedStats = await AsyncStorage.getItem('stats');
        if (storedStats) {
          // Invertimos el array para que las partidas más recientes aparezcan arriba
          setStats(JSON.parse(storedStats).reverse());
        }
      } catch (e) {
        console.log("Error cargando estadísticas");
      }
    };
    loadStats();
  }, []);

  const clearStats = async () => {
    Alert.alert("Borrar Historial", "¿Estás seguro de que querés borrar todo?", [
      { text: "Cancelar", style: "cancel" },
      { 
        text: "Sí, borrar", 
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem('stats');
          setStats([]);
        }
      }
    ]);
  };

  // Esta función decide cómo se dibuja cada "fila" de la lista
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Puntaje: {item.score}</Text>
      <Text style={styles.cardText}>Modo: {item.mode}</Text>
      <Text style={styles.cardText}>Dificultad: {item.difficulty}</Text>
      <Text style={styles.cardDate}>{item.date}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mejores Puntajes</Text>

      {stats.length === 0 ? (
        <Text style={styles.emptyText}>No hay partidas jugadas todavía.</Text>
      ) : (
        <FlatList
          data={stats}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          style={styles.list}
        />
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={[styles.button, { backgroundColor: '#ef4444' }]} onPress={clearStats}>
          <Text style={styles.buttonText}>Borrar Historial</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, { backgroundColor: '#4b5563' }]} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f3f4f6' },
  title: { fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#1f2937' },
  emptyText: { textAlign: 'center', fontSize: 16, color: '#6b7280', marginTop: 20 },
  list: { flex: 1 },
  card: { backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 1.41, elevation: 2 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#10b981', marginBottom: 5 },
  cardText: { fontSize: 16, color: '#374151' },
  cardDate: { fontSize: 12, color: '#9ca3af', textAlign: 'right', marginTop: 10 },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  button: { padding: 15, borderRadius: 8, width: '48%', alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function HomeScreen({ navigation }) {
  // Guardamos la dificultad seleccionada. Por defecto arranca en 'Facil'
  const [difficulty, setDifficulty] = useState('Facil'); 

  const startGame = (mode) => {
    // Viajamos a la pantalla 'Game' y le pasamos la dificultad y el modo elegido
    navigation.navigate('Game', { mode, difficulty });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Juego de Cálculos</Text>

      <Text style={styles.subtitle}>Dificultad actual: {difficulty}</Text>
      <View style={styles.row}>
        <TouchableOpacity style={styles.diffButton} onPress={() => setDifficulty('Facil')}><Text style={styles.btnText}>Fácil</Text></TouchableOpacity>
        <TouchableOpacity style={styles.diffButton} onPress={() => setDifficulty('Medio')}><Text style={styles.btnText}>Medio</Text></TouchableOpacity>
        <TouchableOpacity style={styles.diffButton} onPress={() => setDifficulty('Dificil')}><Text style={styles.btnText}>Difícil</Text></TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>Selecciona un modo de juego:</Text>
      <TouchableOpacity style={styles.modeButton} onPress={() => startGame('Clasico')}><Text style={styles.btnText}>Clásico</Text></TouchableOpacity>
      <TouchableOpacity style={styles.modeButton} onPress={() => startGame('VerdaderoFalso')}><Text style={styles.btnText}>Verdadero / Falso</Text></TouchableOpacity>
      <TouchableOpacity style={styles.modeButton} onPress={() => startGame('MultipleChoice')}><Text style={styles.btnText}>Multiple Choice</Text></TouchableOpacity>
      <TouchableOpacity style={styles.modeButton} onPress={() => startGame('ContraReloj')}><Text style={styles.btnText}>Contra Reloj</Text></TouchableOpacity>

      <TouchableOpacity style={[styles.modeButton, { backgroundColor: '#4b5563', marginTop: 20 }]} onPress={() => navigation.navigate('Stats')}>
        <Text style={styles.btnText}>Ver Estadísticas</Text>
      </TouchableOpacity>
    </View>
  );
}

// Acá se le da el estilo visual (colores, márgenes) a los elementos
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#f3f4f6' },
  title: { fontSize: 30, fontWeight: 'bold', textAlign: 'center', marginBottom: 30, color: '#1f2937' },
  subtitle: { fontSize: 18, textAlign: 'center', marginBottom: 10, marginTop: 20, color: '#374151' },
  row: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  diffButton: { backgroundColor: '#3b82f6', padding: 10, borderRadius: 8, width: '30%', alignItems: 'center' },
  modeButton: { backgroundColor: '#10b981', padding: 15, borderRadius: 8, marginBottom: 10, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function GameScreen({ route, navigation }) {
  const { mode, difficulty, rounds } = route.params;
  const isTimeAttack = mode === 'ContraReloj';
  const maxRounds = rounds || 10;

  const getMaxTime = () => {
    if (difficulty === 'Facil') return 15;
    if (difficulty === 'Medio') return 10;
    return 7; 
  };
  const currentMaxTime = getMaxTime();

  const [question, setQuestion] = useState({ text: '', answer: 0, showAnswer: 0 });
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(isTimeAttack ? 60 : currentMaxTime);
  const [inputText, setInputText] = useState('');
  const [gameActive, setGameActive] = useState(true);

  useEffect(() => {
    generateQuestion();
  }, []);

  useEffect(() => {
    if (!gameActive || timeLeft <= 0) return;
    const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, gameActive]);

  useEffect(() => {
    if (timeLeft === 0 && gameActive) {
      if (isTimeAttack) {
        endGame(score);
      } else {
        handleTimeout();
      }
    }
  }, [timeLeft, gameActive, isTimeAttack, score]);

  const generateQuestion = () => {
    let maxNum = difficulty === 'Facil' ? 10 : difficulty === 'Medio' ? 50 : 100;
    let num1 = Math.floor(Math.random() * maxNum) + 1;
    let num2 = Math.floor(Math.random() * maxNum) + 1;
    let operator = Math.random() > 0.5 ? '+' : '-';
    
    if (difficulty === 'Dificil' && Math.random() > 0.5) {
      operator = '*';
      num1 = Math.floor(Math.random() * 15) + 1;
      num2 = Math.floor(Math.random() * 10) + 1;
    }

    if (operator === '-' && num1 < num2) {
      let temp = num1;
      num1 = num2;
      num2 = temp;
    }

    let correctAnswer = operator === '+' ? num1 + num2 : operator === '-' ? num1 - num2 : num1 * num2;
    let fakeAnswer = correctAnswer + Math.floor(Math.random() * 5) + 1;
    let text = `${num1} ${operator} ${num2}`;

    setQuestion({ text, answer: correctAnswer, showAnswer: Math.random() > 0.5 ? correctAnswer : fakeAnswer });

    let opts = [correctAnswer, correctAnswer + 1, correctAnswer - 2, correctAnswer + 5].sort(() => Math.random() - 0.5);
    setOptions(opts);

    if (!isTimeAttack) setTimeLeft(currentMaxTime);
    setInputText('');
  };

  const calculatePoints = (isCorrect) => {
    if (!isCorrect) return -30;
    let timeSpent = isTimeAttack ? 0 : (currentMaxTime - timeLeft);
    
    let limit75Percent = currentMaxTime * 0.75;
    return timeSpent <= limit75Percent ? 100 : 70;
  };

  const handleAnswer = (userAnswer) => {
    if (!gameActive) return;
    const isCorrect = parseInt(userAnswer) === question.answer;

    if (isTimeAttack && !isCorrect) {
      endGame(score); 
      return;
    }

    const pts = calculatePoints(isCorrect);
    const newScore = score + pts;
    setScore(newScore);
    nextRound(newScore);
  };

  const handleTFAnswer = (userSaidTrue) => {
    if (!gameActive) return;
    const isActuallyTrue = question.answer === question.showAnswer;
    const isCorrect = userSaidTrue === isActuallyTrue;
    
    if (isTimeAttack && !isCorrect) {
      endGame(score);
      return;
    }

    const pts = calculatePoints(isCorrect);
    const newScore = score + pts;
    setScore(newScore);
    nextRound(newScore);
  };

  const handleTimeout = () => {
    if (!gameActive) return;
    const newScore = score - 50;
    setScore(newScore);
    nextRound(newScore);
  };

  const nextRound = (currentScore) => {
    if (!isTimeAttack && round < maxRounds) {
      setRound(prev => prev + 1);
      generateQuestion();
    } else if (isTimeAttack && timeLeft > 0) {
      setRound(prev => prev + 1);
      generateQuestion();
    } else {
      endGame(currentScore);
    }
  };

  const endGame = async (finalScore) => {
    const scoreToSave = finalScore !== undefined ? finalScore : score;
    setGameActive(false);
    
    try {
      const newStat = { score: scoreToSave, mode, difficulty, date: new Date().toLocaleDateString() };
      const storedStats = await AsyncStorage.getItem('stats');
      const currentStats = storedStats ? JSON.parse(storedStats) : [];
      currentStats.push(newStat);
      await AsyncStorage.setItem('stats', JSON.stringify(currentStats));
    } catch (e) {
      console.log("Error guardando datos");
    }

    Alert.alert('¡Juego Terminado!', `Tu puntaje final es: ${scoreToSave}`, [
      { text: 'Ver Estadísticas', onPress: () => navigation.replace('Stats') },
      { text: 'Volver al Menú', onPress: () => navigation.popToTop() }
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Ronda: {isTimeAttack ? '∞' : round + '/' + maxRounds}</Text>
        <Text style={styles.headerText}>Puntos: {score}</Text>
        <Text style={[styles.headerText, { color: timeLeft <= 3 ? 'red' : 'black' }]}>⏳ {timeLeft}s</Text>
      </View>

      <Text style={styles.questionText}>
        {question.text} {mode === 'VerdaderoFalso' && `= ${question.showAnswer}`}
      </Text>

      {mode === 'Clasico' && (
        <View style={styles.inputContainer}>
          <TextInput 
            style={styles.input} 
            keyboardType="numeric" 
            value={inputText} 
            onChangeText={setInputText} 
            onSubmitEditing={() => handleAnswer(inputText)}
            autoFocus
          />
          <TouchableOpacity style={styles.button} onPress={() => handleAnswer(inputText)}>
            <Text style={styles.buttonText}>Responder</Text>
          </TouchableOpacity>
        </View>
      )}

      {mode === 'VerdaderoFalso' && (
        <View style={styles.row}>
          <TouchableOpacity style={[styles.button, { backgroundColor: '#10b981' }]} onPress={() => handleTFAnswer(true)}>
            <Text style={styles.buttonText}>Verdadero</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, { backgroundColor: '#ef4444' }]} onPress={() => handleTFAnswer(false)}>
            <Text style={styles.buttonText}>Falso</Text>
          </TouchableOpacity>
        </View>
      )}

      {(mode === 'MultipleChoice' || mode === 'ContraReloj') && (
        <View style={styles.grid}>
          {options.map((opt, index) => (
            <TouchableOpacity key={index} style={styles.choiceButton} onPress={() => handleAnswer(opt)}>
              <Text style={styles.buttonText}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f9fafb' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 40, backgroundColor: '#e5e7eb', padding: 10, borderRadius: 8 },
  headerText: { fontSize: 18, fontWeight: 'bold' },
  questionText: { fontSize: 48, fontWeight: 'bold', textAlign: 'center', marginBottom: 40 },
  inputContainer: { alignItems: 'center' },
  input: { borderWidth: 2, borderColor: '#d1d5db', borderRadius: 8, width: '60%', fontSize: 30, textAlign: 'center', padding: 10, marginBottom: 20 },
  button: { backgroundColor: '#3b82f6', padding: 15, borderRadius: 8, width: '45%', alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
  row: { flexDirection: 'row', justifyContent: 'space-around' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  choiceButton: { backgroundColor: '#8b5cf6', padding: 20, borderRadius: 8, width: '48%', alignItems: 'center', marginBottom: 15 }
});
import React, { useState } from 'react';
import { View, TextInput, FlatList, TouchableOpacity, Text, StyleSheet } from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS, icons } from "./constants";

const GOOGLE_API_KEY = icons.GoogleAPIKey;

export default function CustomGooglePlaces({ onPlaceSelect }) {
    const [query, setQuery] = useState('');
    const [predictions, setPredictions] = useState([]);

    // Fetch autocomplete predictions
    const fetchPredictions = async (input) => {
        setQuery(input);
        if (input.length < 2) return setPredictions([]);
        try {
            const res = await axios.get(
                `https://maps.googleapis.com/maps/api/place/autocomplete/json`,
                { params: { input, key: GOOGLE_API_KEY } }
            );
            setPredictions(res.data.predictions || []);
        } catch (err) {
            console.error(err);
        }
    };

    // Fetch details including lat/lng
    const selectPlace = async (place_id) => {
        try {
            const res = await axios.get(
                `https://maps.googleapis.com/maps/api/place/details/json`,
                {
                    params: {
                        place_id,
                        fields: 'geometry,formatted_address',
                        key: GOOGLE_API_KEY,
                    },
                }
            );
            const details = res.data.result;
            onPlaceSelect({
                address: details.formatted_address,
                location: details.geometry.location,
            });
            setPredictions([]);
            setQuery(details.formatted_address);
        } catch (err) {
            console.error(err);
        }
    };

    // Clear input
    const clearInput = () => {
        setQuery('');
        setPredictions([]);
    };

    return (
        <View style={styles.container}>
            <View style={styles.inputWrapper}>
                <TextInput
                    value={query}
                    onChangeText={fetchPredictions}
                    placeholder="Search location"
                    placeholderTextColor="#888"
                    style={styles.input}
                />
                {query.length > 0 && (
                    <TouchableOpacity style={styles.clearButton} onPress={clearInput}>
                        <Icon name="close" size={20} color="#666" />
                    </TouchableOpacity>
                )}
            </View>

            {predictions.length > 0 && (
                <FlatList
                    data={predictions}
                    keyExtractor={(item) => item.place_id}
                    style={styles.list}
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.itemContainer}
                            onPress={() => selectPlace(item.place_id)}
                        >
                            <Text style={styles.itemText}>{item.description}</Text>
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        paddingHorizontal: 12,
        height: 50,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#000',
    },
    clearButton: {
        marginLeft: 8,
    },
    list: {
        backgroundColor: '#fff',
        borderRadius: 8,
        marginTop: 4,
        maxHeight: 200,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    itemContainer: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    itemText: {
        fontSize: 16,
        color: '#333',
    },
});

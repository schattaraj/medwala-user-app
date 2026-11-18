import React from 'react';
import {
    StyleSheet,
    View,
    TouchableOpacity,
    Image,
    Dimensions,
    Text
} from 'react-native';
import { COLORS, icons } from "../constants";
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
navigator.geolocation = require('react-native-geolocation-service');
import CustomGooglePlaces from '../CustomGooglePlaces';
const sliderWidth = Dimensions.get('window').width;
const sliderHeight = Dimensions.get('window').height;

const SearchLocations = ({ navigation, route }) => {
    return (
        <SafeAreaView style={styles.safeArea}>
             <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search Location</Text>
      </View>
       <View style={styles.searchContainer}>
        <CustomGooglePlaces
          onPlaceSelect={(place) => {
            navigation.push('AddNewLocation', {
              location: place.location,
              getback: route.params.getback,
            });
          }}
        />
      </View>   
        </SafeAreaView>
    );
};

export default SearchLocations;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: 'white',
    },
    headerContainer: {
        flexDirection: 'row',
        paddingHorizontal: 10,
        paddingVertical: 12,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    },
    backIcon: {
        width: 24,
        height: 24,
        tintColor: COLORS.black,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.black,
        marginLeft: 12,
      },
});

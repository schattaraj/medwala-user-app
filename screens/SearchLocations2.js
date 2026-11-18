import React, { Component } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    FlatList,
    TouchableOpacity,
    Image,
    ImageBackground,
    LogBox,
    Dimensions,
    Modal,
    ColorPropType,
    TextInput
} from 'react-native';
import { COLORS, SIZES, FONTS, icons, images } from "../constants"
// import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
navigator.geolocation = require('react-native-geolocation-service');
import LinearGradient from 'react-native-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context';
import GooglePlacesTextInput from 'react-native-google-places-textinput';


const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class SearchLocations extends Component {
    constructor(props) {
        super(props);
        this.state = {
        };
    }
    componentDidMount() {
    }
    render() {
        return (
            <SafeAreaView
                style={{
                    flex: 1,
                    backgroundColor: 'white'
                }}
            >
                <View
                    style={{
                        flexDirection: 'row',
                        paddingHorizontal: 10
                    }}
                >
                    <TouchableOpacity
                        onPress={() => this.props.navigation.goBack()}
                    >
                        <Image
                            source={icons.back_arrow}
                            resizeMode="contain"
                            style={{
                                width: 20,
                                height: 20,
                                tintColor: COLORS.black,
                                marginTop: 12
                            }}
                        />
                    </TouchableOpacity>
                    <GooglePlacesTextInput
      apiKey="AIzaSyAFkLT1PNls0HcQ6eb2ARdlj5SvsVMyQqk"
      fetchDetails={true}
      textInputProps={{
        placeholderTextColor: '#999',
        style: {
          color: 'black',   // <-- THIS FIXES INVISIBLE TEXT
        }
      }}
      detailsFields={['formattedAddress', 'location', 'viewport', 'photos']}
      onPlaceSelect={(place) => {
        this.props.navigation.push('AddNewLocation', {
            location: place.details.location,
            getback: this.props.route.params.getback
        });
      }}
      style={{
        container: {
          width: '100%',
          marginHorizontal: 0,
          marginTop: 10,
        },
        input: {
          height: 56,
          borderWidth: 0,
          borderRadius: 4,
          fontSize: 16,
          paddingHorizontal: 12,
          backgroundColor: '#F5F5F5',
          elevation: 2,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.2,
          shadowRadius: 1,
          color: 'black', // ignored by the library unless added in textInputProps
        },
      }}
    />

                </View>
            </SafeAreaView>
        )
    }
}

export default SearchLocations;


const styles = StyleSheet.create({

})

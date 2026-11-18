import React, { Component } from 'react';
import MapView, { Marker } from 'react-native-maps';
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
  PermissionsAndroid,
  Platform
} from 'react-native';
import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import { SafeAreaView } from 'react-native-safe-area-context';


const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class AddNewLocation extends Component {
  constructor(props) {
    super(props);
    this.state = {
      latitude: this.props.route.params['location'].lat,
      longitude: this.props.route.params['location'].lng,
    };
  }
  handleGoBack() {
    this.props.navigation.pop(2);
    this.props.route.params.getback(this.state.latitude, this.state.longitude);
  }
  render() {
    return (
      <SafeAreaView
        style={{
          flex: 1,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: COLORS.secondary,
            paddingVertical: 10,
            paddingHorizontal: 10,
          }}
        >
          <TouchableOpacity
            onPress={() => this.props.navigation.pop(1)}
          >
            <Image
              source={icons.back_arrow}
              resizeMode="contain"
              style={{
                width: 20,
                height: 20,
                tintColor: COLORS.white,
              }}
            />
          </TouchableOpacity>
          <Text
            style={{
              color: COLORS.white,
              ...FONTS.body3,
              marginLeft: 10
            }}
          >
            Long Press Marker To Drag on Exact Location
          </Text>
        </View>

        <MapView
          initialRegion={{
            latitude: this.state.latitude,
            longitude: this.state.longitude,
            latitudeDelta: 0.0029,
            longitudeDelta: 0.0029,
          }}
          onRegionChangeComplete={(region) => this.setState({
            latitude: region.latitude,
            longitude: region.longitude
          })}
          style={{
            flex: 1,
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {/* <Image
            style={{
              width: 40,
              height: 40,
            }}
            source={{ uri: 'https://static.thenounproject.com/png/9007-200.png' }}
          /> */}
        </MapView>
        <Image
          style={{
            width: 40,
            height: 40,
            left: '45%',
            position: 'absolute',
            top: '48%'
          }}
          source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/google-map-marker.png' }}
        />
        <TouchableOpacity
          style={{
            width: sliderWidth - 80,
            backgroundColor: COLORS.secondary,
            height: 50,
            borderRadius: 10,
            marginBottom: Platform.OS === 'ios' ? sliderHeight * 0.07 : 15,
            paddingHorizontal: 10,
            paddingVertical: 2,
            position: 'absolute',
            alignSelf: 'center',
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onPress={() => this.handleGoBack()}
        >
          <Text
            style={{
              ...FONTS.h2,
              color: COLORS.white,
              marginLeft: 7,
              fontWeight: 'bold'
            }}
          >
            Confirm Location
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }
}

export default AddNewLocation;




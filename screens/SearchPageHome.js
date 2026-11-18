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
  SafeAreaView,
  Modal,
  ColorPropType,
  Platform,
  StatusBar
} from 'react-native';
import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import { TextInput } from 'react-native-gesture-handler';
import Stars from 'react-native-stars';
import * as geolib from 'geolib';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';


const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class SearchPageHome extends Component {
  constructor(props) {
    super(props);
    this.state = {
      searchedShops: [],
      allShops: [],
      lat: this.props.route.params['latitude'],
      longi: this.props.route.params['longitude'],
      phone: '',
      searchText: ''
    };
  }
  componentDidMount() {
    if (this.props.route.params['user'] != '') {
      this.setState({
        phone: JSON.parse(this.props.route.params['user']).phone
      })
      setTimeout(function () {
        this.getShopsForThisLocation();
      }.bind(this), 100);
    }
  }
  handleSearchInput(text) {
    //console.log(text)
    //console.log(this.state.allShops.filter((allShops) => allShops.name.includes(text)))
    if (text == '') {
      this.setState({
        searchText: text,
        searchedShops: []
      })
    }
    else {
      this.setState({
        searchText: text,
        searchedShops: this.state.allShops.filter((allShops) => allShops.name.includes(text))
      })
    }
  }
  getDistanceofShop(lat, lng, type) {
    const getDistance = geolib.getDistance(
      { latitude: this.state.lat, longitude: this.state.longi },
      { latitude: lat, longitude: lng }
    );
    if (type == 'top') {
      return (
        <Text
          style={{
            ...FONTS.body4,
            color: COLORS.gray
          }}
        >
          {(getDistance / 1000).toFixed(1)} Kms
        </Text>
      );
    }
    else {
      return (
        <Text
          style={{
            ...FONTS.body4,
            color: COLORS.gray
          }}
        >
          {(getDistance / 1000).toFixed(1)} Kms Away
        </Text>
      );
    }
  }
  getShopsForThisLocation() {
    fetch('https://medwala.in/app_medwala/v1/getShopsForLocation.php?alldata=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
        latitude: this.state.lat,
        longitude: this.state.longi
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        //console.log(responseJson)
        if (responseJson['response'] == 'Success') {
          this.setState({
            allShops: responseJson['allshops'],
          })
          console.log("responseJson['allshops']",responseJson['allshops'])
        }
        else {
          alert(responseJson);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
  render() {
    return (
      <SafeAreaInsetsContext.Consumer>
        {insets => (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: 'white',
          paddingTop: insets ? insets.top : 0,
        }}
      >
        <View style={{ overflow: 'hidden', paddingBottom: 5 }}>
          <View
            style={{
              backgroundColor: '#fff',
              width: sliderWidth,
              height: 60,
              shadowColor: '#000',
              shadowOffset: { width: 1, height: 1 },
              shadowOpacity: 0.4,
              shadowRadius: 3,
              elevation: 5,
              flexDirection: 'row',
              paddingHorizontal: 10,
              alignItems: 'center'
            }}
          >
            <TouchableOpacity
              onPress={() => {
                // this.props.navigation.goBack()
                if (this.props.navigation.canGoBack()) {
                  this.props.navigation.goBack();
                } else {
                  this.props.navigation.navigate('HomeScreen'); // go back to Tabs
                }
              }}
            >
              <Image
                source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/109618.png' }}
                resizeMode="contain"
                style={{
                  width: 20,
                  height: 20,
                  tintColor: COLORS.black
                }}
              />
            </TouchableOpacity>
            <TextInput
              style={{
                color: COLORS.black,
                marginLeft: 10
              }}
              value={this.state.searchText}
              placeholder='Enter Store Name Here'
              placeholderTextColor={COLORS.gray}
              autoFocus={true}
              autoCorrect={false}
              autoCapitalize='words'
              onChangeText={(text) => this.handleSearchInput(text)}
            />
          </View>
        </View>
        <ScrollView>
          <View style={{ flex: 1, paddingBottom: 130 }}>

            <View
              style={{
                width: sliderWidth - 20,
                marginTop: 0,
                alignSelf: 'center',
              }}
            >
              {
                this.state.searchedShops.map((item, index) =>
                (

                  <TouchableOpacity
                    style={{
                      height: 130,
                      width: '100%',
                      marginTop: 15,
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 10,
                      borderBottomColor: COLORS.gray,
                      borderBottomWidth: 0.2
                    }}
                    key={index}
                    onPress={() => this.props.navigation.navigate('ShopDetail', {
                      latitude: this.state.lat,
                      longitude: this.state.longi,
                      shopid: item.id,
                      phone: this.state.phone,
                      prescriptions: ''
                    })}
                  >
                    <ImageBackground source={{ uri: item.profile_image }} resizeMode="cover"
                      style={{
                        width: 120,
                        height: 100,
                        justifyContent: 'flex-end',
                        alignItems: 'center'
                      }}
                      imageStyle={{ borderRadius: 10 }}
                    >
                      <View
                        style={{
                          backgroundColor: 'rgba(0,0,0,0.3)',
                          height: 30,
                          width: '100%',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderBottomLeftRadius: 10,
                          borderBottomRightRadius: 10
                        }}
                      >
                        <Text style={{ color: COLORS.white, ...FONTS.body3, fontWeight: 'bold' }}>{item.discount_percentage}% OFF</Text>
                      </View>
                    </ImageBackground>
                    {
                      item.badgetext != '' ?
                        <View
                          style={{
                            position: 'absolute',
                            top: 10,
                            left: 0,
                            padding: 5,
                            backgroundColor: item.badgebackgroundcolor,
                            borderRadius: 3
                          }}
                        >
                          <Text
                            style={{
                              color: item.badgetextcolor
                            }}
                          >
                            {item.badgetext}
                          </Text>
                        </View>
                        :
                        <></>
                    }
                    <View
                      style={{
                        marginLeft: 10,
                      }}
                    >
                      <Text
                        style={{
                          ...FONTS.h3,
                          fontWeight: 'bold',
                          color: COLORS.black
                        }}
                      >
                        {item.name.length > 22 ? item.name.substring(0, 22) + '..' : item.name}
                      </Text>
                      <View
                        style={{
                          alignItems: 'flex-start',
                          flexDirection: 'row'
                        }}
                      >
                        <Stars
                          display={item.rating * 1}
                          spacing={3}
                          count={5}
                          disabled={true}
                          starSize={13}
                          fullStar={{ uri: 'https://medwala.in/app_medwala/v1/appImages/star.png' }}
                          emptyStar={{ uri: 'https://medwala.in/app_medwala/v1/appImages/stargray.png' }}
                        />
                        <Text
                          style={{
                            marginLeft: 5
                          }}
                        >
                          {((item.rating) * 1).toFixed(2)} ({item.ratingcount})
                        </Text>
                      </View>
                      <Text
                        style={{
                          ...FONTS.body4,
                          color: COLORS.gray
                        }}
                      >
                        {item.area}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.body4,
                          color: COLORS.gray
                        }}
                      >
                        {item.categories_name}
                      </Text>
                      {this.getDistanceofShop(item.lati, item.longi, 'normal')}
                    </View>
                  </TouchableOpacity>
                )
                )
              }

            </View>

          </View>
        </ScrollView>
      </SafeAreaView>
        )}
      </SafeAreaInsetsContext.Consumer>
    )
  }
}

export default SearchPageHome;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
  sliderDot: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    alignSelf: 'center',
    padding: 30
  },
  dotActive: {
    margin: 3,
    color: 'black'
  },
  dotNotActive: {
    margin: 3,
    color: 'white'
  }
})

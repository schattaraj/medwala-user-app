import React, { Component } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context';
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import Stars from 'react-native-stars';
import * as geolib from 'geolib';
import Header from './Header';

import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class FavouritsPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      phone: '',
      wishlist: [],
      isLoading: true,
      latitude: this.props.latitude,
      longitude: this.props.longitude
    };
  }
  componentDidMount() {
    if (this.props['user'] != '') {
      this.setState({
        phone: JSON.parse(this.props['user']).phone
      })
      setTimeout(function () {
        this.getUserWishList();
        this._unsubscribe = this.props.navigation.addListener('focus', () => {
          this.getUserWishList();
        });
      }.bind(this), 1000);
    }
    else {
      this.props.skiploginfuction();
    }
  }
  getDistanceofShop(lat, lng, type) {
    const getDistance = geolib.getDistance(
      { latitude: this.state.latitude, longitude: this.state.longitude },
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
  getUserWishList = () => {
    fetch('https://medwala.in/app_medwala/v1/reqAllWishlist.php?favouritspage=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: '65967895b68thhgfbthdurvsd5v65876bginmgj',
        phone: this.state.phone
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        //console.log(responseJson)
        if (responseJson == 'nodata') {
          this.setState({ wishlist: [], isLoading: false });
        }
        else {
          this.setState({ wishlist: responseJson, isLoading: false });
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  render() {
    if (this.props['user'] == '') {
      return (
        <></>
      );
    }
    if (this.state.isLoading == true) {
      return (
        <SafeAreaView>
          {/* <SkeletonContent
            containerStyle={{ flex: 1, width: '100%' }}
            isLoading={true}
            layout={[
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
            ]}
          >
          </SkeletonContent> */}
          <SkeletonPlaceholder>
  <SkeletonPlaceholder.Item width="100%">
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={100}
      borderRadius={10}
      marginBottom={6}
      marginTop={10}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={100}
      borderRadius={10}
      marginBottom={6}
      marginTop={10}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={100}
      borderRadius={10}
      marginBottom={6}
      marginTop={10}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={100}
      borderRadius={10}
      marginBottom={6}
      marginTop={10}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={100}
      borderRadius={10}
      marginBottom={6}
      marginTop={10}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={100}
      borderRadius={10}
      marginBottom={6}
      marginTop={10}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={100}
      borderRadius={10}
      marginBottom={6}
      marginTop={10}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={100}
      borderRadius={10}
      marginBottom={6}
      marginTop={10}
      marginHorizontal={20}
      alignSelf="center"
    />
  </SkeletonPlaceholder.Item>
</SkeletonPlaceholder>
        </SafeAreaView>
      );
    }
    if (this.state.latitude == '') {
      return (
        <SafeAreaView
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Text
            style={{
              ...FONTS.h3,
              color: COLORS.secondary,
              padding: 20,
            }}
          >Unable To Grab Your Location. Please Check Back Later</Text>
        </SafeAreaView>
      );
    }
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white,
        }}
      >
        <Header title="Favourits" navigation={this.props.navigation} />
        {
          this.state.wishlist != '' ?
            <View
              style={{
                width: sliderWidth - 20,
                marginTop: 0,
                alignSelf: 'center',
              }}
            >
              {
                this.state.wishlist.map((item, index) =>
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
                      latitude: this.state.latitude,
                      longitude: this.state.longitude,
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
            :
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                marginTop: 30,
                paddingTop: 100
              }}
            >
              <Image
                source={icons.favouritsIcon}
                style={{
                  width: 100,
                  height: 100,
                }}
              />
              <Text
                style={{
                  ...FONTS.body3, color: COLORS.secondary, fontWeight: 'bold'
                }}
              >No Favourites Found!</Text>
            </View>
        }
      </SafeAreaView>
    )
  }
}

export default FavouritsPage;


const styles = StyleSheet.create({
  input: {
    margin: 15,
    height: 45,
    width: sliderWidth - 40,
    borderColor: COLORS.gray,
    borderWidth: 2,
    borderRadius: 10,
    padding: 10,
  },
})

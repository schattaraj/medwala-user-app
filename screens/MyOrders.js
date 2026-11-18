import React, { Component } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import LinearGradient from 'react-native-linear-gradient'
// import * as Progress from 'react-native-progress';
import Stars from 'react-native-stars';
import Header from './Header';

import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { SafeAreaView } from 'react-native-safe-area-context';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class MyOrders extends Component {
  constructor(props) {
    super(props);
    this.state = {
      phone: this.props.route.params['phone'],
      isLoading: true,
      tabName: 'ongoing',
      allOrders: [],
      allOrdersFiltered: [],
      ratingModal: false,
      ratingShopName: '',
      ratingOrderid: '',
      ratingGiven: '',
      ratingSuccess: false,
      subMittingReview: false,
      refreshing: false
    }
  }
  handleRatingSubmit() {
    if (this.state.ratingGiven == '' || this.state.ratingGiven == 0) {
      alert('Please Select A Rating To Submit');
    }
    else {
      this.setState({
        subMittingReview: true
      })
      //console.log(this.state.ratingOrderid, this.state.ratingShopName, this.state.ratingGiven)
      fetch('https://medwala.in/app_medwala/v1/submitOrderRating.php', {
        method: 'post',
        header: {
          'Accept': 'application/json',
          'Content-type': 'application/json'
        },
        body: JSON.stringify({
          reqId: 'x2m48cgfuy348mfu38xfu34xflx4wlcfjs4ijf4v',
          phone: this.state.phone,
          ratingOrderid: this.state.ratingOrderid,
          ratingGiven: this.state.ratingGiven
        })
      })
        .then((response) => response.json())
        .then((responseJson) => {

          if (responseJson == 'Success') {
            this.setState({
              ratingSuccess: true,
              subMittingReview: false
            })
          }
          this.getUserAllOrders()

        })
        .catch((error) => {
          alert(error);
        });
    }
  }
  Capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  headerArea() {
    return (
      <Header title="My Orders" navigation={this.props.navigation} />
    );
  }
  componentDidMount() {
    //console.log(this.props.route.params['shopID'])
    console.log("Props",this.props);
    this.getUserAllOrders();
    this.props.navigation.addListener('focus', () => {
      this.getUserAllOrders();
    });
  }
  onRefresh() {
    this.setState({ refreshing: true });
    this.getUserAllOrders();
    setTimeout(function () {
      this.setState({ refreshing: false });
    }.bind(this), 2000);
  }
  getUserAllOrders() {
    fetch('https://medwala.in/app_medwala/v1/getAllOrders.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'aduyq3n7yxry892nry28mru0r193mur01rxieaoulhfxngdsvfgs',
        phone: this.state.phone,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log("allOrders",responseJson);
        this.setState({
          isLoading: false,
          allOrders: responseJson,
        })

        //console.log(responseJson.filter((responseJson) => responseJson.status != 'submitted' && responseJson.status != 'pending' && responseJson.status != 'delivered' && responseJson.status != 'cancel' && responseJson.shopname != '').length)
      })
      .catch((error) => {
        alert(error);
      });
  }
  mainContentArea() {
    return (
      <View
        style={{
          paddingBottom: 150,
        }}
      >

        {
          this.state.allOrders == '' ?
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                marginTop: 30
              }}
            >
              <Image
                source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/868517.png' }}
                style={{
                  width: 300,
                  height: 300,
                }}
              />
            </View>
            :
            this.state.allOrders.map((item, index) =>
            (
              <TouchableOpacity
                style={{
                  width: sliderWidth,
                  paddingHorizontal: 20,
                  paddingVertical: 15,
                  borderBottomColor: COLORS.lightGray,
                  borderBottomWidth: 1,
                  marginBottom: 10,
                }}
                key={index}
                onPress={() => this.props.navigation.navigate('OrderDetails', {
                  order: item
                })}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <View
                    style={{
                      paddingBottom: 10,
                      maxWidth: '65%'
                    }}
                  >
                    <Text
                      style={{
                        color: COLORS.black,
                        fontWeight: 'bold',

                      }}
                    >
                      #{item.quoteid}
                    </Text>
                    <Text
                      style={{
                        color: COLORS.black,
                        marginTop: 5,
                        ...FONTS.body4
                      }}
                    >
                      {item.shopname}
                    </Text>
                  </View>
                  <View
                    style={{

                    }}
                  >
                    <View
                      style={{
                        backgroundColor: item.status_background_color_for_app,
                        padding: 5,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 5
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: 'bold',
                          ...FONTS.body4,
                          color: item.status_text_color_for_app
                        }}
                      >{this.Capitalize(item.status)}</Text>
                    </View>
                  </View>
                </View>
                {/* <Progress.Bar progress={(1 * item.orderprocess) / 100} width={sliderWidth - 40} />*/}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 7,
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.black,
                      ...FONTS.body4
                    }}
                  >
                    {item.status == 'delivered' ? 'Delivered on' : 'Exp Delivery'}
                  </Text>

                </View>
                <Text
                  style={{
                    color: COLORS.gray,
                    ...FONTS.body4,
                  }}
                >
                  {item.status == 'delivered' ? item.deliverydate : item.exp_del_datetime}
                </Text>
                {
                  item.status == 'shipped' ?
                    <View
                      style={{
                        backgroundColor: COLORS.secondary,
                        padding: 5,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 5
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: 'bold',
                          ...FONTS.body4,
                          color: COLORS.white
                        }}
                      >Delivery OTP : {item.deliveryotp}</Text>
                    </View>
                    :
                    <></>
                }

                {
                  item.status == 'delivered' ?
                    <View
                      style={{
                        width: '100%',
                        marginTop: 10,
                        alignItems: 'flex-end'
                      }}
                    >
                      {
                        item.rating == '' || item.rating == null ?
                          <TouchableOpacity
                            style={{
                              backgroundColor: COLORS.secondary,
                              paddingVertical: 7,
                              paddingHorizontal: 15,
                              borderRadius: 7
                            }}
                            onPress={() => this.setState({
                              ratingModal: true,
                              ratingSuccess: false,
                              ratingShopName: item.shopname,
                              ratingOrderid: item.id
                            })}
                          >
                            <Text
                              style={{
                                color: COLORS.white,
                                ...FONTS.body3,
                                fontWeight: 'bold'
                              }}
                            >
                              Rate Order
                            </Text>
                          </TouchableOpacity>
                          :
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center'
                            }}
                          >
                            <Text
                              style={{
                                ...FONTS.body4,
                                color: COLORS.black,
                              }}
                            >Your Rating : </Text>
                            <Image
                              source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/star.png' }}
                              style={{
                                height: 15,
                                width: 15
                              }}
                            />
                            <Text
                              style={{
                                ...FONTS.body4,
                                color: COLORS.black,
                                fontWeight: '500',
                                marginLeft: 5
                              }}
                            >{item.rating}</Text>
                          </View>
                      }

                    </View>
                    :
                    <></>
                }
              </TouchableOpacity>
            )
            )
        }

      </View>
    );
  }
  render() {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: 'white'
        }}
      >
        {this.headerArea()}
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={() => this.onRefresh()}
              colors={[COLORS.secondary, COLORS.primary, COLORS.black]}
            />
          }
        >
          {
            this.state.isLoading == true ?
              <SafeAreaView>
                {/* <SkeletonContent
                  containerStyle={{ flex: 1, width: '100%' }}
                  isLoading={true}
                  layout={[
                    { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 70, borderRadius: 10, marginBottom: 6, marginTop: 20, marginHorizontal: 20, alignSelf: 'center' },
                    { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 70, borderRadius: 10, marginBottom: 6, marginTop: 20, marginHorizontal: 20, alignSelf: 'center' },
                    { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 70, borderRadius: 10, marginBottom: 6, marginTop: 20, marginHorizontal: 20, alignSelf: 'center' },
                    { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 70, borderRadius: 10, marginBottom: 6, marginTop: 20, marginHorizontal: 20, alignSelf: 'center' },
                  ]}
                >
                </SkeletonContent> */}
                <SkeletonPlaceholder>
  <SkeletonPlaceholder.Item width="100%">
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={70}
      borderRadius={10}
      marginBottom={6}
      marginTop={20}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={70}
      borderRadius={10}
      marginBottom={6}
      marginTop={20}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={70}
      borderRadius={10}
      marginBottom={6}
      marginTop={20}
      marginHorizontal={20}
      alignSelf="center"
    />
    <SkeletonPlaceholder.Item
      width={sliderWidth - 40}
      height={70}
      borderRadius={10}
      marginBottom={6}
      marginTop={20}
      marginHorizontal={20}
      alignSelf="center"
    />
  </SkeletonPlaceholder.Item>
</SkeletonPlaceholder>

              </SafeAreaView>
              :
              this.mainContentArea()
          }
        </ScrollView>
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          transparent={true}
          visible={this.state.ratingModal}
          onRequestClose={() => this.setState({
            ratingModal: false
          })}
        >
          <TouchableOpacity
            style={{
              height: '70%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({
              ratingModal: false
            })}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '30%',
              marginTop: 'auto',
              backgroundColor: COLORS.white,
              paddingHorizontal: 10,
              paddingVertical: 15,
              alignItems: 'center',
            }}>
            {
              this.state.ratingSuccess == true ?
                <>
                  <Image
                    source={{ uri: 'https://cdn.dribbble.com/users/2185205/screenshots/7886140/02-lottie-tick-01-instant-2.gif' }}
                    style={{
                      width: sliderWidth,
                      height: 100,
                      resizeMode: 'contain',
                      marginTop: 20
                    }}
                  />
                  <Text
                    style={{
                      ...FONTS.h2,
                      color: 'green',
                      fontWeight: '800',
                      marginBottom: 10,
                    }}
                  >
                    Thank You!
                  </Text>
                  <Text
                    style={{
                      ...FONTS.body4,
                      color: COLORS.gray,
                      fontWeight: '400',
                      textAlign: 'center'
                    }}
                  >
                    Your Rating is Valueable For Us
                  </Text>
                </>
                :
                <>
                  <Text
                    style={{
                      ...FONTS.h2,
                      color: COLORS.black,
                      fontWeight: '400',
                      marginBottom: 10
                    }}
                  >
                    {this.state.ratingShopName}
                  </Text>
                  <Stars
                    half={false}
                    default={0}
                    spacing={sliderWidth / 35}
                    count={5}
                    starSize={40}
                    update={(val) => { this.setState({ ratingGiven: val }) }}
                    fullStar={{ uri: 'https://medwala.in/app_medwala/v1/appImages/star.png' }}
                    emptyStar={{ uri: 'https://medwala.in/app_medwala/v1/appImages/stargray.png' }}
                  />
                  <Text
                    style={{
                      ...FONTS.body4,
                      color: COLORS.gray,
                      fontWeight: '400',
                      marginTop: 10,
                      textAlign: 'center'
                    }}
                  >
                    Share Your Experience About This Order With {this.state.ratingShopName}
                  </Text>
                  {
                    this.state.subMittingReview == true ?
                      <ActivityIndicator size={'large'} color={COLORS.secondary} style={{ marginTop: 10 }} />
                      :
                      <TouchableOpacity
                        style={{
                          backgroundColor: COLORS.secondary,
                          paddingVertical: 7,
                          paddingHorizontal: 30,
                          borderRadius: 7,
                          marginTop: 10
                        }}
                        onPress={() => this.handleRatingSubmit()}
                      >
                        <Text
                          style={{
                            color: COLORS.white,
                            ...FONTS.body2,
                            fontWeight: 'bold'
                          }}
                        >
                          Submit
                        </Text>
                      </TouchableOpacity>
                  }
                </>
            }
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
}

export default MyOrders;
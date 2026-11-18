import React, { Component } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context';
import { SliderBox } from "react-native-image-slider-box";
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import RazorpayCheckout from 'react-native-razorpay';
import ImageView from "react-native-image-viewing";

import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import { TextInput } from 'react-native-gesture-handler';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class CartPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      images: [],
      isLoading: true,
      userQuotations: [],
      quoteImages: [],
      phone: '',
      modalVisible: false,
      cancelOrderDetails: '',
      cancelModal: false,
      visible: false,
      imageIndex: 0,
      cancellationReasons: ["I Have Changed My Mind", "Getting Better Price Offers", "Time is Too Much", "Others"],
      selectedCancelReason: '',
      selectedCancelReasonOthers: '',
      paymentModal: false,
      paymentModalItem: ''
    };
  }
  componentDidMount() {
    if (this.props['user'] != '') {
      this.setState({
        phone: JSON.parse(this.props['user']).phone
      })
      setTimeout(function () {
        this.getAllQuotationSubmitted();
        this.props.navigation.addListener('focus', () => {
          this.getAllQuotationSubmitted();
        });
      }.bind(this), 100);
    }
    else {
      this.props.skiploginfuction();
    }
  }
  launchPaymentModal(item) {
    this.setState({
      paymentModal: true,
      paymentModalItem: item
    })
  }
  handleImagePressed(index, allImages) {
    this.setState({
      images: []
    })
    allImages.forEach(element => {

      setTimeout(function () {
        this.setState({
          images: [
            ...this.state.images,
            {
              uri: element,
            }
          ]
        })
        //console.log(element)
      }.bind(this), 1);

    })

    this.setState({
      visible: true,
      imageIndex: index,
    })
  }
  getAllQuotationSubmitted() {

    fetch('https://medwala.in/app_medwala/v1/submitQuotationRequest.php?getAllUserQuotationSubmitted=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'd7q367qjz63j9q8d3k3dze108k239e8129e2ue9u2e',
        phone: this.state.phone,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log(responseJson)
        if (responseJson['response'] == 'Success') {
          this.setState({
            userQuotations: responseJson['userQuotations'],
            isLoading: false
          })
        }
        else {
          this.setState({
            userQuotations: [],
            isLoading: false
          })
        }
        //console.log()

      })
      .catch((error) => {
        alert(error);
      });
  }
  handleCashonDelivery(item) {
    this.setState({
      paymentModal: false,
    })
    fetch('https://medwala.in/app_medwala/v1/submitQuotationRequest.php?updatePaymentStatus=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'adsdmqx3r323r237r83927rk8r3u8rka3onrhf',
        phone: this.state.phone,
        payid: 'COD',
        itemid: item.id,
        type: 'update'
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {

        if (responseJson == 'Success') {
          this.setState({
            modalVisible: true,
          })
          this.getAllQuotationSubmitted();
        }
        else {
          alert(responseJson)
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  handlePayment(item) {
    var options = {
      description: 'Medicine Buy From - ' + item.shopname,
      image: 'https://medwala.in/app_medwala/v1/appImages/medwalalogo.png',
      currency: 'INR',
      key: 'rzp_test_563ZYL8Ybx8VXh', // Your api key
      amount: item.shopamount * 100,
      name: 'Medwala',
      prefill: {
        email: JSON.parse(this.props['user']).email,
        contact: JSON.parse(this.props['user']).phone,
        name: JSON.parse(this.props['user']).name
      },
      theme: { color: COLORS.secondary }
    }

    RazorpayCheckout.open(options).then((data) => {
      this.setState({
        paymentModal: false
      })
      fetch('https://medwala.in/app_medwala/v1/submitQuotationRequest.php?updatePaymentStatus=1', {
        method: 'post',
        header: {
          'Accept': 'application/json',
          'Content-type': 'application/json'
        },
        body: JSON.stringify({
          reqId: 'adsdmqx3r323r237r83927rk8r3u8rka3onrhf',
          phone: this.state.phone,
          payid: data.razorpay_payment_id,
          itemid: item.id,
          type: 'update'
        })
      })
        .then((response) => response.json())
        .then((responseJson) => {

          if (responseJson == 'Success') {
            this.setState({
              modalVisible: true,
            })
            this.getAllQuotationSubmitted();
          }
          else {
            alert(responseJson)
          }

        })
        .catch((error) => {
          alert(error);
        });
    }).catch((error) => {
      // handle failure
      alert('Oops! Your Payment Has Been Cancelled.')
      //alert(`Error: ${error.code} | ${error.description}`);
    });
  }
  handleCancelOrder() {
    if (this.state.selectedCancelReason == 'Others') {
      if (this.state.selectedCancelReasonOthers == '') {
        alert('Please Select A Cancellation Request!');
        return false;
      }
    }
    else {
      if (this.state.selectedCancelReason == '') {
        alert('Please Select A Cancellation Request!');
        return false;
      }
    }
    this.setState({
      cancelModal: false,
      isLoading: true
    })
    const reasonActual = this.state.selectedCancelReason == 'Others' ? this.state.selectedCancelReasonOthers : this.state.selectedCancelReason;


    fetch('https://medwala.in/app_medwala/v1/submitQuotationRequest.php?updatePaymentStatus=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'adsdmqx3r323r237r83927rk8r3u8rka3onrhf',
        phone: this.state.phone,
        itemid: this.state.cancelOrderDetails.id,
        type: 'cancel',
        reason: reasonActual
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {

        if (responseJson == 'Success') {
          this.getAllQuotationSubmitted();
        }
        else {
          alert(responseJson)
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
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white,
        }}
      >
        <LinearGradient
          colors={[COLORS.primary, COLORS.secondary]}
          style={{
            width: '100%',
            height: 50,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Text
            style={{
              color: COLORS.white,
              ...FONTS.h3,
              fontWeight: 'bold'
            }}
          >
            MY CART
          </Text>
        </LinearGradient>
        {
          this.state.isLoading == true ?
            <SkeletonContent
              containerStyle={{ flex: 1, width: '100%' }}
              isLoading={true}
              layout={[
                { key: '1', width: 180, height: 20, marginBottom: 6, marginTop: 100, alignSelf: "center" },
                { key: '2', width: 220, height: 40, marginBottom: 6, alignSelf: "center" },
                { key: '3', width: 180, height: 20, marginBottom: 6, alignSelf: "center" },
                { key: '33', width: 180, height: 20, marginLeft: 20, marginTop: 40 },
                { key: '4', width: '100%', height: 150, borderRadius: 10, marginBottom: 6, marginTop: 5 },
                { key: '43', width: '100%', height: 180, borderRadius: 10, marginBottom: 6, marginTop: 5 },
                { key: '32', width: 180, height: 20, marginLeft: 20, marginTop: 40 },
                { key: '45', width: '100%', height: 150, borderRadius: 10, marginBottom: 6, marginTop: 5 },
              ]}
            >
            </SkeletonContent>
            :
            <ScrollView>
              <View
                style={{
                  paddingBottom: 200
                }}
              >
                {
                  this.state.userQuotations == '' ?
                    <View
                      style={{
                        flex: 1,
                        marginTop: 20,
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}
                    >
                      <Image
                        source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/emptycart.jpg' }}
                        style={{
                          height: 700,
                          width: sliderWidth
                        }}
                      />
                    </View>
                    :
                    this.state.userQuotations.map((item, index) =>
                    (

                      <View
                        style={{
                          width: sliderWidth - 30,
                          alignSelf: 'center',
                          marginTop: 20,
                          borderRadius: 10,
                          shadowOffset: { width: 0, height: 0 },
                          shadowColor: 'black',
                          shadowOpacity: 1,
                          elevation: 5,
                          // background color must be set
                          backgroundColor: COLORS.white, // invisible color,
                          padding: 15
                        }}
                        key={index}
                      >
                        <View
                          style={{
                            width: '100%',
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <LinearGradient
                            colors={[COLORS.primary, COLORS.secondary]}
                            style={{
                              height: 30,
                              paddingHorizontal: 10,
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: 6
                            }}
                          >
                            <Text
                              style={{
                                color: COLORS.white,
                                ...FONTS.body3,
                                fontWeight: 'bold'
                              }}
                            >
                              Open Order
                            </Text>
                          </LinearGradient>
                          <TouchableOpacity
                            onPress={() => this.setState({
                              cancelOrderDetails: item,
                              cancelModal: true
                            })}
                          >
                            <Text
                              style={{
                                color: COLORS.secondary
                              }}
                            >Cancel</Text>
                          </TouchableOpacity>
                        </View>
                        <Text
                          style={{
                            color: COLORS.black,
                            fontWeight: 'bold',
                            marginTop: 7
                          }}
                        >{item.shopname}</Text>
                        <Text
                          style={{
                            color: COLORS.gray,
                            fontWeight: 'bold',
                            marginTop: 7,
                            fontSize: 12
                          }}
                        >Delivery in {item.delivery_hour_by_shop} Hour(s)</Text>
                        <View
                          style={{
                            width: sliderWidth - 60,
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: sliderHeight * 0.5,
                            overflow: 'hidden'
                          }}
                        >
                          <SliderBox
                            images={JSON.parse(this.state.userQuotations[index].quoteimages)}
                            sliderBoxHeight={sliderHeight * 0.5}
                            onCurrentImagePressed={indexs => this.handleImagePressed(indexs, JSON.parse(this.state.userQuotations[index].quoteimages))}
                            dotColor="#FFEE58"
                            inactiveDotColor="#90A4AE"
                            ImageComponentStyle={{ borderRadius: 10, width: sliderWidth - 60, marginTop: 15 }}
                          />
                        </View>

                        <View
                          style={{
                            flexDirection: 'row',
                            width: '100%',
                            marginTop: 10,
                            alignItems: 'center',
                            justifyContent: 'space-between'
                          }}
                        >
                          <Text
                            style={{
                              fontWeight: 'bold',
                              ...FONTS.h3
                            }}
                          >Total : ₹ {(item.shopamount * 1).toLocaleString('en-IN')}</Text>
                          <TouchableOpacity
                            onPress={() => this.launchPaymentModal(item)}
                          >
                            <LinearGradient
                              colors={['#006400', 'green']}
                              style={{
                                width: 100,
                                height: 30,
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: 6,
                                width: 100,
                                height: 30,
                              }}
                            >
                              <Text
                                style={{
                                  color: COLORS.white,
                                  ...FONTS.body3,
                                }}
                              >
                                Place Order
                              </Text>
                            </LinearGradient>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )
                    )
                }

              </View>

            </ScrollView>

        }

        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          //presentationStyle={'formSheet'}
          transparent={true}
          visible={this.state.modalVisible}
          onRequestClose={() => {
            console.log('closed');
            this.setState({
              modalVisible: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              height: '70%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({ modalVisible: false })}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '30%',
              paddingTop: 20,
              backgroundColor: COLORS.white,
              alignItems: 'center'
            }}>
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <Text style={{ color: '#0a8a14', ...FONTS.h2 }}>Order Successful</Text>
              <Text style={{ color: 'grey', ...FONTS.body3 }}>Check Order Status in Profile - My Orders</Text>
              <Image
                source={{ uri: 'https://cdn.dribbble.com/users/2185205/screenshots/7886140/02-lottie-tick-01-instant-2.gif' }}
                resizeMode="contain"
                style={{
                  width: sliderWidth,
                  height: 200,
                }}
              />
            </View>
          </View>
        </Modal>
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          //presentationStyle={'formSheet'}
          transparent={true}
          visible={this.state.cancelModal}
          onRequestClose={() => {
            console.log('closed');
            this.setState({
              cancelModal: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              height: '50%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({ cancelModal: false })}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '50%',
              paddingTop: 20,
              backgroundColor: COLORS.white,
              paddingHorizontal: 20
            }}>
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.body3
              }}
            >Please Select A Reason of Cancellation</Text>
            {
              this.state.cancellationReasons.map((item, index) =>
              (

                <TouchableOpacity
                  onPress={() => this.setState({
                    selectedCancelReason: item
                  })}
                  key={index}
                  style={{
                    marginTop: 10,
                    borderWidth: this.state.selectedCancelReason == item ? 2 : 1,
                    borderColor: this.state.selectedCancelReason == item ? COLORS.secondary : COLORS.black,
                    padding: 10,
                    borderRadius: 10
                  }}
                >
                  <Text
                    style={{
                      color: this.state.selectedCancelReason == item ? COLORS.secondary : COLORS.black,
                    }}
                  >{item}</Text>
                </TouchableOpacity>
              )
              )
            }
            {
              this.state.selectedCancelReason == 'Others' ?
                <TextInput
                  style={{
                    marginTop: 10,
                    borderWidth: this.state.selectedCancelReason == 'Others' ? 2 : 1,
                    borderColor: this.state.selectedCancelReason == 'Others' ? COLORS.secondary : COLORS.black,
                    padding: 10,
                    borderRadius: 10
                  }}
                  autoFocus={true}
                  placeholder='Please Mention The Reason Here'
                  onChangeText={(text) => this.setState({
                    selectedCancelReasonOthers: text
                  })}
                />
                :
                <></>
            }
            <View
              style={{
                justifyContent: 'space-between',
                flexDirection: 'row',
                marginTop: 15
              }}
            >
              <TouchableOpacity
                style={{
                  width: '45%',
                  height: 55,
                  backgroundColor: COLORS.secondary,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onPress={() => this.handleCancelOrder()}
              >
                <Text style={{ ...FONTS.body3, color: COLORS.white }}>Yes, Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  width: '45%',
                  height: 55,
                  backgroundColor: COLORS.white,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: COLORS.secondary
                }}
                onPress={() => this.setState({ cancelModal: false })}
              >
                <Text style={{ ...FONTS.body3, color: COLORS.secondary }}>No, Leave</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          //presentationStyle={'formSheet'}
          transparent={true}
          visible={this.state.paymentModal}
          onRequestClose={() => {
            console.log('closed');
            this.setState({
              paymentModal: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              height: '80%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({ paymentModal: false })}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '20%',
              paddingTop: 20,
              backgroundColor: COLORS.white,
              paddingHorizontal: 20
            }}>
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.body3
              }}
            >Select A Payment Method</Text>
            <View
              style={{
                justifyContent: 'space-between',
                flexDirection: 'row',
                marginTop: 15
              }}
            >
              <TouchableOpacity
                style={{
                  width: '47%',
                  height: 55,
                  backgroundColor: COLORS.secondary,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onPress={() => this.handleCashonDelivery(this.state.paymentModalItem)}
              >
                <Text style={{ ...FONTS.body3, color: COLORS.white }}>Cash on Delivery</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  width: '47%',
                  height: 55,
                  backgroundColor: COLORS.white,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: COLORS.secondary
                }}
                onPress={() => this.handlePayment(this.state.paymentModalItem)}
              >
                <Text style={{ ...FONTS.body3, color: COLORS.secondary }}>Pay Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <ImageView
          images={this.state.images}
          imageIndex={this.state.imageIndex}
          visible={this.state.visible}
          onRequestClose={() => this.setState({
            visible: false
          })}
        />
      </SafeAreaView>
    )
  }
}

export default CartPage;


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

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
  RefreshControl,
  Pressable
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context';
import { SliderBox } from "react-native-image-slider-box";
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import RazorpayCheckout from 'react-native-razorpay';
import ImageView from "react-native-image-viewing";
import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import { TextInput } from 'react-native-gesture-handler';
import Header from './Header';
// import Icon from 'react-native-vector-icons/Feather';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Icon from 'react-native-vector-icons/MaterialIcons';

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
      paymentModalItem: '',
      quioteItems: [],
      refreshing: false,
      billModal: false,
      itemTotal: 0,
      platformFee: 0,
      deliveryCharge: 0,
      totalBill: 0,
      pickupAddress: '',
      dropAddress: '',
      deliverydistance: '',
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
  onRefresh() {
    this.setState({ refreshing: true });
    this.getAllQuotationSubmitted();
    setTimeout(function () {
      this.setState({ refreshing: false });
    }.bind(this), 2000);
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
        console.log("responseJson", responseJson);
        if (responseJson['response'] == 'Success') {
          this.setState({
            userQuotations: responseJson['userQuotations'],
            quioteItems: responseJson['quoteItems'],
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
          if (this.props.refreshCartCount) this.props.refreshCartCount();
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
    // console.log(item);
    // var options = {
    //   description: 'Medicine Buy From - ' + item.shopname,
    //   image: 'https://medwala.in/app_medwala/v1/appImages/medwalalogo.png',
    //   currency: 'INR',
    //   key: icons.RazorpayAPIkey, // Your api key
    //   amount: item.shopamount * 100,
    //   name: 'Medwala',
    //   prefill: {
    //     email: JSON.parse(this.props['user']).email,
    //     contact: JSON.parse(this.props['user']).phone,
    //     name: JSON.parse(this.props['user']).name
    //   },
    //   theme: { color: COLORS.secondary }
    // }
    // Step 1: Fetch order_id from your backend
    fetch('https://medwala.in/razorpay.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: Number(item.shopamount) + Number(item.delivery_charge) + Number(item.platform_fee),
        currency: 'INR'
      })
    })
      .then(response => response.json())
      .then(orderResponse => {
        console.log('Order Response:', orderResponse);
        const orderId = orderResponse.order_id;
        console.log("Order ID: ", orderId);

        // Step 2: Pass order_id to Razorpay Checkout
        const options = {
          description: 'Medicine Buy From - ' + item.shopname,
          image: 'https://medwala.in/app_medwala/v1/appImages/medwalalogo.png',
          currency: 'INR',
          key: icons.RazorpayAPIkey, // Your api key
          // key: icons.RazorpayTestAPIkey,
          amount: (Number(item.shopamount) + Number(item.delivery_charge) + Number(item.platform_fee)) * 100,
          name: 'Medwala',
          order_id: orderId, // 👈 Required for signature verification
          prefill: {
            email: JSON.parse(this.props['user']).email,
            contact: JSON.parse(this.props['user']).phone,
            name: JSON.parse(this.props['user']).name
          },
          theme: { color: COLORS.secondary }
        };

        RazorpayCheckout.open(options).then(paymentData => {
          console.log('Payment Success:', paymentData);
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
              payid: paymentData.razorpay_payment_id,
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
                if (this.props.refreshCartCount) this.props.refreshCartCount();
              }
              else {
                alert(responseJson)
              }

            })
            .catch((error) => {
              alert(error);
            });
        }).catch(error => {
          console.log('Payment Failed:', error);
        });
      })
      .catch(error => {
        console.error('Order creation failed:', error);
      });

    // RazorpayCheckout.open(options).then((data) => {
    //   this.setState({
    //     paymentModal: false
    //   })
    //   fetch('https://medwala.in/app_medwala/v1/submitQuotationRequest.php?updatePaymentStatus=1', {
    //     method: 'post',
    //     header: {
    //       'Accept': 'application/json',
    //       'Content-type': 'application/json'
    //     },
    //     body: JSON.stringify({
    //       reqId: 'adsdmqx3r323r237r83927rk8r3u8rka3onrhf',
    //       phone: this.state.phone,
    //       payid: data.razorpay_payment_id,
    //       itemid: item.id,
    //       type: 'update'
    //     })
    //   })
    //     .then((response) => response.json())
    //     .then((responseJson) => {

    //       if (responseJson == 'Success') {
    //         this.setState({
    //           modalVisible: true,
    //         })
    //         this.getAllQuotationSubmitted();
    //       }
    //       else {
    //         alert(responseJson)
    //       }

    //     })
    //     .catch((error) => {
    //       alert(error);
    //     });
    // }).catch((error) => {
    //   // handle failure
    //   alert('Oops! Your Payment Has Been Cancelled.')
    //   //alert(`Error: ${error.code} | ${error.description}`);
    // });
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
          if (this.props.refreshCartCount) this.props.refreshCartCount();
        }
        else {
          alert(responseJson)
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  handleTotalBill(itemTotal, platformFee, deliveryCharge, pickupAddress, dropAddress, deliverydistance) {
    this.setState({
      itemTotal: itemTotal,
      platformFee: platformFee,
      deliveryCharge: deliveryCharge,
      totalBill: itemTotal + platformFee + deliveryCharge,
      pickupAddress: pickupAddress,
      dropAddress: dropAddress,
      deliverydistance: deliverydistance
    })
    this.setState({ billModal: true })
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
        <Header title="My Cart" navigation={this.props.navigation} />
        {
          this.state.isLoading == true ?
            // <SkeletonContent
            //   containerStyle={{ flex: 1, width: '100%' }}
            //   isLoading={true}
            //   layout={[
            //     { key: '1', width: 180, height: 20, marginBottom: 6, marginTop: 100, alignSelf: "center" },
            //     { key: '2', width: 220, height: 40, marginBottom: 6, alignSelf: "center" },
            //     { key: '3', width: 180, height: 20, marginBottom: 6, alignSelf: "center" },
            //     { key: '33', width: 180, height: 20, marginLeft: 20, marginTop: 40 },
            //     { key: '4', width: '100%', height: 150, borderRadius: 10, marginBottom: 6, marginTop: 5 },
            //     { key: '43', width: '100%', height: 180, borderRadius: 10, marginBottom: 6, marginTop: 5 },
            //     { key: '32', width: 180, height: 20, marginLeft: 20, marginTop: 40 },
            //     { key: '45', width: '100%', height: 150, borderRadius: 10, marginBottom: 6, marginTop: 5 },
            //   ]}
            // >
            // </SkeletonContent>
            <SkeletonPlaceholder>
              <SkeletonPlaceholder.Item width="100%">
                <SkeletonPlaceholder.Item
                  width={180}
                  height={20}
                  marginBottom={6}
                  marginTop={100}
                  alignSelf="center"
                />
                <SkeletonPlaceholder.Item
                  width={220}
                  height={40}
                  marginBottom={6}
                  alignSelf="center"
                />
                <SkeletonPlaceholder.Item
                  width={180}
                  height={20}
                  marginBottom={6}
                  alignSelf="center"
                />
                <SkeletonPlaceholder.Item
                  width={180}
                  height={20}
                  marginLeft={20}
                  marginTop={40}
                />
                <SkeletonPlaceholder.Item
                  width="100%"
                  height={150}
                  borderRadius={10}
                  marginBottom={6}
                  marginTop={5}
                />
                <SkeletonPlaceholder.Item
                  width="100%"
                  height={180}
                  borderRadius={10}
                  marginBottom={6}
                  marginTop={5}
                />
                <SkeletonPlaceholder.Item
                  width={180}
                  height={20}
                  marginLeft={20}
                  marginTop={40}
                />
                <SkeletonPlaceholder.Item
                  width="100%"
                  height={150}
                  borderRadius={10}
                  marginBottom={6}
                  marginTop={5}
                />
              </SkeletonPlaceholder.Item>
            </SkeletonPlaceholder>

            :
            <ScrollView
              refreshControl={
                <RefreshControl
                  refreshing={this.state.refreshing}
                  onRefresh={() => this.onRefresh()}
                  colors={[COLORS.secondary, COLORS.primary, COLORS.black]}
                />
              }

            >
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
                            marginTop: 10
                          }}
                        >
                          <View
                            style={{
                              flexDirection: 'row',
                              borderBottomColor: COLORS.gray,
                              borderBottomWidth: 0.3,
                              paddingBottom: 8
                            }}
                          >
                            <Text
                              style={{
                                fontWeight: 'bold',
                                width: '50%'
                              }}
                            >
                              Items
                            </Text>
                            {/* <Text
                              style={{
                                fontWeight: 'bold',
                                width: '19%'
                              }}
                            >
                              MRP
                            </Text> */}
                            <Text
                              style={{
                                fontWeight: 'bold',
                                width: '19%'
                              }}
                            >
                              QTY
                            </Text>
                            <Text
                              style={{
                                fontWeight: 'bold',
                                width: '19%',
                                textAlign: 'center'
                              }}
                            >
                              Price
                            </Text>
                            <Text
                              style={{
                                fontWeight: 'bold',
                              }}
                            >
                              Total
                            </Text>
                          </View>
                          {
                            this.state.quioteItems.filter((quioteItems) => quioteItems.quoteid == item.quoteid).map((item, index) =>
                            (

                              <View
                                style={{
                                  flexDirection: 'row',
                                  borderBottomColor: COLORS.gray,
                                  borderBottomWidth: 0.3,
                                  paddingBottom: 8,
                                  paddingTop: 8
                                }}
                                key={index}
                              >
                                <Text
                                  style={{
                                    width: '50%'
                                  }}
                                >
                                  {item.medname}
                                </Text>
                                <Text
                                  style={{
                                    width: '19%',
                                  }}
                                >
                                  {item.qty} Pkt{item.qty > 1 ? '(s)' : ''}
                                </Text>
                                {/* <Text
                                  style={{
                                    width: '19%'
                                  }}
                                >
                                  {item.mrp}
                                </Text> */}
                                <View
                                  style={{
                                    width: '19%',
                                    flexDirection: 'row'
                                  }}
                                >
                                  <Text
                                    style={{
                                      textDecorationLine: 'line-through',
                                      fontWeight: '400',
                                      marginRight: 2
                                    }}
                                  >
                                    {Number(item.mrp).toFixed(2)}
                                  </Text>
                                  <Text
                                    style={{ fontWeight: 'bold' }}
                                  >
                                    {Number(item.price).toFixed(2)}
                                  </Text>
                                  {/* ({item.discount}) */}
                                </View>
                                <Text
                                  style={{
                                  }}
                                >
                                  {item.total}
                                </Text>
                              </View>


                            )
                            )
                          }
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
                          <TouchableOpacity
                            onPress={() => this.handleTotalBill(Number(item.shopamount), Number(item.platform_fee), Number(item.delivery_charge), item?.address, item?.fulladdress, item?.delivery_distance)}
                            style={{ flexDirection: 'row', alignItems: 'center' }}
                          >
                            <View
                              style={{ marginRight: 5 }}
                            >
                              <Text
                                style={{
                                  fontWeight: 'bold',
                                  ...FONTS.h4,
                                  color: 'green',
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                }}
                              >Total Bill : ₹ {(Number(item.shopamount) + Number(item.delivery_charge) + Number(item.platform_fee) * 1).toLocaleString('en-IN')}</Text>
                              <Text
                                style={{
                                  color: '#444'
                                }}
                              >
                                Incl. taxes and charges
                              </Text>
                            </View>
                            <Icon name="chevron-right" size={24} color="green" />
                          </TouchableOpacity>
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
                justifyContent: 'center',
                flexDirection: 'row',
                marginTop: 15
              }}
            >
              {/* <TouchableOpacity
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
              </TouchableOpacity> */}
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
        <Modal
          animationType="slide"
          transparent={true}
          visible={this.state.billModal}
          onRequestClose={() => this.setState({ billModal: false })} // Android back button
        >
          <View style={styles.modalOverlay}>
            <View style={styles.bottomSheet}>
              <Text style={styles.header}>Bill Summary</Text>
              <Text style={styles.item}>Item Total: ₹{this.state.itemTotal}</Text>
              <Text style={styles.item}>Platform Fee: ₹{this.state.platformFee}</Text>
              <Text style={styles.item}>Delivery Charge: ₹{this.state.deliveryCharge}</Text>
              <Text style={styles.total}>Total: ₹{this.state.totalBill}</Text>
              <View
                style={{
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: COLORS.lightGray,
                  padding: 12,
                  marginTop: 15,
                  width: '100%',
                  alignSelf: 'center',
                  backgroundColor: COLORS.white
                }}
              >

                {/* Pickup Address */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start'
                  }}
                >
                  <Icon
                    name="local-pharmacy"
                    size={22}
                    color={COLORS.primary}
                    style={{ marginTop: 2 }}
                  />

                  <View
                    style={{
                      marginLeft: 8,
                      flex: 1
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: 'bold',
                        color: COLORS.black,
                        fontSize: 15
                      }}
                    >
                      Pickup Address
                    </Text>

                    <Text
                      style={{
                        color: COLORS.gray,
                        fontSize: 14,
                        marginTop: 2
                      }}
                    >
                      {this.state.pickupAddress}
                    </Text>
                  </View>
                </View>


                {/* Divider */}
                <View
                  style={{
                    borderBottomWidth: 1,
                    borderBottomColor: '#eee',
                    marginVertical: 12
                  }}
                />


                {/* Drop Address */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start'
                  }}
                >
                  <Icon
                    name="location-on"
                    size={22}
                    color={COLORS.secondary}
                    style={{ marginTop: 2 }}
                  />

                  <View
                    style={{
                      marginLeft: 8,
                      flex: 1
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: 'bold',
                        color: COLORS.black,
                        fontSize: 15
                      }}
                    >
                      Delivery Address
                    </Text>

                    <Text
                      style={{
                        color: COLORS.gray,
                        fontSize: 14,
                        marginTop: 2
                      }}
                    >
                      {this.state.dropAddress}
                    </Text>
                  </View>
                </View>
                {/* Divider */}
                {this.state.deliverydistance
                &&
                <View
                  style={{
                    borderBottomWidth: 1,
                    borderBottomColor: '#eee',
                    marginVertical: 12
                  }}
                />
                 }
                {/* Distance */}
                {this.state.deliverydistance
                &&
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center'
                  }}
                >
                  <Icon
                    name="directions"
                    size={22}
                    color={COLORS.primary}
                  />

                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 14,
                      color: COLORS.black,
                      fontWeight: '500'
                    }}
                  >
                    Distance: {this.state.deliverydistance} km
                  </Text>
                </View>
                 }
              </View>                 
              <Pressable
                onPress={() => this.setState({ billModal: false })}
                style={styles.closeButton}
              >
                <Text style={styles.closeText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 10,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  item: {
    fontSize: 18,
    marginVertical: 4,
  },
  total: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: '#d92d20',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
})

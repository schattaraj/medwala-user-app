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
  Linking
} from 'react-native';
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import LinearGradient from 'react-native-linear-gradient'
import { TabView, TabBar, SceneMap } from 'react-native-tab-view';
import ImageView from "react-native-image-viewing";
import Header from './Header';

import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import { SafeAreaView } from 'react-native-safe-area-context';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class OrderDetails extends Component {
  constructor(props) {
    super(props);
    this.state = {
      order: this.props.route.params['order'],
      index: 0,
      routes: [
        { key: 'first', title: 'Order Summery' },
        { key: 'second', title: 'Others' },
      ],
      prescriptions: [],
      quotations: [],
      tracking: [],
      visiblePrescriptions: false,
      imageIndexPrescriptions: 0,
      visibleQuotations: false,
      imageIndexQuotations: 0,
      imagesPrescriptions: [],
      imagesQuotations: [],
      quioteItems: [],
      refreshing: false,
      currentnav: 'summery',
      drop_tracking_url: '',
      rider_name: '',
      rider_contact: '',
      sfx_status: '',
    }
  }
  componentDidMount() {
    this.otherOrderDetails();
  }
  onRefresh() {
    this.setState({ refreshing: true });
    this.otherOrderDetails();
    setTimeout(function () {
      this.setState({ refreshing: false });
    }.bind(this), 2000);
  }
  otherOrderDetails() {
    fetch('https://medwala.in/app_medwala/v1/getOrderDetails.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'asudyx3n7ynr82r982mufx2893u982',
        orderid: this.state.order.id,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log("responseJson", responseJson);
        if (responseJson['response'] == 'Success') {
          this.setState({
            prescriptions: responseJson['prescription_images'],
            quotations: responseJson['quotation_images'],
            tracking: responseJson['tracking'],
            quioteItems: responseJson['quioteItems'],
            drop_tracking_url: responseJson['item']['drop_tracking_url'],
            rider_name: responseJson['item']['rider_name'] || '',
            rider_contact: responseJson['item']['rider_contact'] || '',
            sfx_status: responseJson['item']['sfx_status'] || ''
          })
          responseJson['prescription_images'].forEach(element => {

            this.setState({
              imagesPrescriptions: [
                ...this.state.imagesPrescriptions,
                {
                  uri: element['image'],
                }
              ]
            })

          });
          if (responseJson['quotation_images'] != '') {
            responseJson['quotation_images'].forEach(element => {

              this.setState({
                imagesQuotations: [
                  ...this.state.imagesQuotations,
                  {
                    uri: element['image'],
                  }
                ]
              })

            });
          }
        }
        else {
          alert(responseJson)
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  Capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  headerArea() {
    return (
      <Header title="Order Details" navigation={this.props.navigation} />
    );
  }
  orderdetails = () => {
    return (
      <View
        style={{
          flex: 1,
        }}>
        <ScrollView
          style={{
            flex: 1,
            backgroundColor: COLORS.white,
            paddingHorizontal: 20,
            paddingVertical: 10
          }}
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
              flexDirection: 'row',
              alignItems: 'center',

            }}
          >
            <Text
              style={{
                color: COLORS.gray,
                ...FONTS.body3
              }}
            >Status : </Text>
            <View
              style={{
                backgroundColor: this.state.order.status_background_color_for_app,
                padding: 5,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 5
              }}
            >
              <Text
                style={{
                  fontWeight: 'bold',
                  ...FONTS.body3,
                  color: this.state.order.status_text_color_for_app
                }}
              >{this.Capitalize(this.state.order.status)}</Text>
            </View>
          </View>
          {
            this.state.order.shopamount != '' && this.state.order.shopamount != null ?
              <View
                style={{
                  width: '100%'
                }}
              >
                <Text
                  style={{
                    color: COLORS.gray,
                    ...FONTS.body3,
                    marginTop: 10
                  }}
                >
                  Total Amount :
                </Text>
                <Text
                  style={{
                    color: COLORS.black,
                    ...FONTS.body4
                  }}
                >
                  {Number(this.state.order.shopamount) + Number(this.state.order.delivery_charge)}
                </Text>
              </View>
              :
              <></>
          }
          <View
            style={{
              width: '100%'
            }}
          >
            <Text
              style={{
                color: COLORS.gray,
                ...FONTS.body3,
                marginTop: 10
              }}
            >
              Delivery Address :
            </Text>
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.body4
              }}
            >
              {this.state.order.fulladdress}, {this.state.order.pincode}
            </Text>
          </View>
          <View
            style={{
              width: '100%'
            }}
          >
            <Text
              style={{
                color: COLORS.gray,
                ...FONTS.body3,
                marginTop: 10
              }}
            >
              Order Number :
            </Text>
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.body4,
              }}
            >
              #{this.state.order.quoteid}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 10,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.gray,
              paddingBottom: 10
            }}
          >
            <View
              style={{
                width: '46%',
                height: 50
              }}
            >
              <Text
                style={{
                  color: COLORS.gray,
                  ...FONTS.body3,
                }}
              >
                {this.state.order.status == 'delivered' ? 'Delivered On' : 'Exp Delivery Date :'}
              </Text>
              <Text
                style={{
                  color: COLORS.black,
                  ...FONTS.body4
                }}
              >
                {this.state.order.status == 'delivered' ? this.state.order.deliverydate : this.state.order.exp_del_datetime}
              </Text>
            </View>
            <View
              style={{
                width: '46%',
                alignItems: 'flex-end',
                height: 50
              }}
            >
              <Text
                style={{
                  color: COLORS.gray,
                  ...FONTS.body3,
                }}
              >
                Ordered On:
              </Text>
              <Text
                style={{
                  color: COLORS.black,
                  ...FONTS.body4
                }}
              >
                {this.state.order.date} {this.state.order.time}
              </Text>
            </View>
          </View>
          <View
            style={{
              marginTop: 10
            }}
          >
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.body3,
                fontWeight: 'bold',
                marginBottom: 10
              }}
            >
              Track Your Order Location
            </Text>

            {this.state?.rider_name ? (
              <TouchableOpacity
                onPress={() => this.state.rider_contact && Linking.openURL('tel:' + this.state.rider_contact)}
                style={{ marginBottom: 10 }}
              >
                <Text style={{ color: COLORS.black, ...FONTS.body4 }}>
                  Delivery partner: {this.state.rider_name}{this.state.rider_contact ? ' (' + this.state.rider_contact + ')' : ''}
                </Text>
              </TouchableOpacity>
            ) : null}
            {this.state?.drop_tracking_url ? (
              <TouchableOpacity
                onPress={() => Linking.openURL(this.state?.drop_tracking_url)}
                style={{
                  backgroundColor: COLORS.primary,
                  paddingVertical: 12,
                  paddingHorizontal: 20,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Text
                  style={{
                    color: COLORS.white,
                    fontWeight: 'bold',
                    ...FONTS.body3
                  }}
                >
                  Track Order
                </Text>
              </TouchableOpacity>
            ) : (
              <Text
                style={{
                  color: COLORS.gray,
                  ...FONTS.body4
                }}
              >
                Tracking not available yet.
              </Text>
            )}
          </View>
          <View
            style={{
              marginTop: 10
            }}
          >
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.body3,
                fontWeight: 'bold',
                marginBottom: 20
              }}
            >
              Track Order
            </Text>

            {/* <TouchableOpacity
              onPress={() => console.log(this.state.tracking)}
            >
              <Text>sadas</Text>
            </TouchableOpacity> */}
            {
              this.state.tracking == '' ?
                <></>
                :
                this.state.tracking.map((item, index) =>
                (

                  <View
                    style={{
                      width: sliderWidth - 30,
                      alignSelf: 'center',
                      borderRadius: 10,
                      shadowOffset: { width: 0, height: 0 },
                      shadowColor: 'black',
                      shadowOpacity: 0.4,
                      elevation: 5,
                      // background color must be set
                      backgroundColor: COLORS.white, // invisible color,
                      padding: 15,
                      flexDirection: 'row',
                      alignItems: 'center',
                      height: 70,
                      marginBottom: 15
                    }}
                    key={index}
                  >
                    <View
                      style={{
                        backgroundColor: item.status == 'ok' ? '#21d952' : COLORS.lightGray,
                        height: 30,
                        width: 30,
                        borderRadius: 20,
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: 'bold',
                          color: COLORS.white
                        }}
                      >{index + 1}</Text>
                    </View>
                    <View
                      style={{
                        marginLeft: 15
                      }}
                    >
                      <Text
                        style={{
                          ...FONTS.h3,
                          color: COLORS.black,
                          fontWeight: 'bold'
                        }}
                      >{item.details}</Text>
                      {
                        item.date != '' ?
                          <Text
                            style={{
                              fontSize: 12,
                              color: COLORS.gray,
                              marginTop: 4
                            }}
                          >{item.date} {item.time}</Text>
                          :
                          <></>
                      }

                    </View>
                  </View>

                )
                )
            }

          </View>
        </ScrollView>
      </View>
    );
  }
  orderpictures = () => {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.white,
        }}>
        <ScrollView
          style={{
            flex: 1,
            backgroundColor: COLORS.white,
          }}
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={() => this.onRefresh()}
              colors={[COLORS.secondary, COLORS.primary, COLORS.black]}
            />
          }
        >
          <Text
            style={{
              color: COLORS.black,
              ...FONTS.body3,
              fontWeight: 'bold',
              marginTop: 15,
              marginLeft: 20
            }}
          >
            Submitted Prescriptions
          </Text>
          <View
            style={{
              width: sliderWidth,
              paddingHorizontal: 20,
              paddingVertical: 20,
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              flex: 1
            }}
          >
            {
              this.state.prescriptions.map((item, index) =>
              (
                <TouchableOpacity
                  style={{
                    height: sliderWidth / 2.3,
                    width: sliderWidth / 2.3,
                    marginBottom: 10,
                    borderRadius: 10,
                    overflow: 'hidden',
                    borderColor: COLORS.black,
                    borderWidth: 0.5
                  }}
                  key={index}
                  onPress={() => this.setState({
                    visiblePrescriptions: true,
                    imageIndexPrescriptions: index
                  })}

                >
                  <Image
                    style={{
                      height: sliderWidth / 2.3,
                      width: sliderWidth / 2.3,
                    }}
                    source={{ uri: item.image }}
                    resizeMode='cover'
                  />
                </TouchableOpacity>
              )
              )
            }
          </View>

          <Text
            style={{
              color: COLORS.black,
              ...FONTS.body3,
              fontWeight: 'bold',
              marginTop: 10,
              marginLeft: 20,
            }}
          >
            Submitted Quotations
          </Text>
          <View
            style={{
              marginTop: 10,
              marginHorizontal: 20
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
              <Text
                style={{
                  fontWeight: 'bold',
                  width: '19%'
                }}
              >
                MRP
              </Text>
              <Text
                style={{
                  fontWeight: 'bold',
                  width: '19%'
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
              this.state.quioteItems.map((item, index) =>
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
                    {item.medname} {item.qty} Pc(s)
                  </Text>
                  <Text
                    style={{
                      width: '19%'
                    }}
                  >
                    {item.mrp}
                  </Text>
                  <Text
                    style={{
                      width: '19%'
                    }}
                  >
                    {item.price} ({item.discount})
                  </Text>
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
              marginHorizontal: 20,
              marginTop: 10,
              // borderTopWidth: 1,
              // borderTopColor: COLORS.gray,
              paddingTop: 10
            }}
          >

            {/* Delivery Charge */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 8
              }}
            >
              <Text
                style={{
                  ...FONTS.body3,
                  color: COLORS.gray
                }}
              >
                Delivery Charge
              </Text>
              <Text
                style={{
                  ...FONTS.body3,
                  color: COLORS.black
                }}
              >
                ₹ {this.state.order.delivery_charge}
              </Text>
            </View>

            {/* Divider */}
            <View
              style={{
                height: 1,
                backgroundColor: COLORS.lightGray,
                marginVertical: 8
              }}
            />

            {/* Grand Total */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between'
              }}
            >
              <Text
                style={{
                  ...FONTS.h3,
                  fontWeight: 'bold',
                  color: COLORS.black
                }}
              >
                Grand Total
              </Text>
              <Text
                style={{
                  ...FONTS.h3,
                  fontWeight: 'bold',
                  color: COLORS.primary
                }}
              >
                ₹ {Number(this.state.order.shopamount) + Number(this.state.order.delivery_charge)}
              </Text>
            </View>

          </View>
        </ScrollView>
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

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-around'
          }}
        >
          <TouchableOpacity
            style={{
              padding: 10,
              borderBottomColor: this.state.currentnav == 'summery' ? COLORS.primary : COLORS.gray,
              borderBottomWidth: 2
            }}
            onPress={() => this.setState({
              currentnav: 'summery'
            })}
          >
            <Text
              style={{
                color: this.state.currentnav == 'summery' ? COLORS.primary : COLORS.gray
              }}
            >Order Summery</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              padding: 10,
              borderBottomColor: this.state.currentnav != 'summery' ? COLORS.primary : COLORS.gray,
              borderBottomWidth: 2
            }}
            onPress={() => this.setState({
              currentnav: 'others'
            })}
          >
            <Text
              style={{
                color: this.state.currentnav != 'summery' ? COLORS.primary : COLORS.gray
              }}
            >Others</Text>
          </TouchableOpacity>
        </View>

        {
          this.state.currentnav == 'summery' ?
            this.orderdetails()
            :
            this.orderpictures()
        }
        {/* <TabView
                    navigationState={this.state}
                    renderScene={SceneMap({
                        first: this.orderdetails,
                        second: this.orderpictures,
                    })}
                    onIndexChange={index => this.setState({ index })}
                    initialLayout={{ width: Dimensions.get('window').width }}
                    renderTabBar={props => (
                        <TabBar
                            {...props}
                            indicatorStyle={{ backgroundColor: COLORS.secondary }}
                            style={{ backgroundColor: 'white' }}
                            labelStyle={{
                                color: COLORS.secondary,
                                fontWeight: 'bold'
                            }}
                        />
                    )}
                /> */}
        <ImageView
          images={this.state.imagesPrescriptions}
          imageIndex={this.state.imageIndexPrescriptions}
          visible={this.state.visiblePrescriptions}
          onRequestClose={() => this.setState({
            visiblePrescriptions: false
          })}
        />
        <ImageView
          images={this.state.imagesQuotations}
          imageIndex={this.state.imageIndexQuotations}
          visible={this.state.visibleQuotations}
          onRequestClose={() => this.setState({
            visibleQuotations: false
          })}
        />
      </SafeAreaView>
    );
  }
}

export default OrderDetails;
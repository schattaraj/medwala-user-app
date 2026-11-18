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
  ActivityIndicator,
  Modal,
  ColorPropType
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import Header from './Header';

import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import { SafeAreaView } from 'react-native-safe-area-context';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class MyAddresses extends Component {
  constructor(props) {
    super(props);
    this.state = {
      latitude: this.props.route.params['latitude'],
      longitude: this.props.route.params['longitude'],
      phone: this.props.route.params['phone'],
      isLoading: true,
      fetchedAddresses: [],
      deleteItemid: '',
      deleteConfirmModal: false
    }
  }
  componentDidMount() {
    //console.log(this.props.route.params['shopID'])
    this.getUserAddresses();
    this.props.navigation.addListener('focus', () => {
      this.getUserAddresses();
    });
  }
  handleDeleteAddress() {
    fetch('https://medwala.in/app_medwala/v1/fetchUserAddesses.php?DeleteAddress=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'x37nrx8d93783uk9wdiwu3doiuowu3d8uodu',
        phone: this.state.phone,
        deleteItemid: this.state.deleteItemid,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        this.setState({
          deleteConfirmModal: false
        })
        if (responseJson['response'] == 'Success') {
          this.getUserAddresses();
        }
        else {
          alert(responseJson)
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  handleAddressSelection(addressid) {
    this.setState({
      selectedAddress: addressid
    })
  }
  getUserAddresses() {
    fetch('https://medwala.in/app_medwala/v1/fetchUserAddesses.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'dduwenrx38ryc83rf823r8f9ur9w3ur32ru32r',
        phone: this.state.phone,
        latitude: this.state.latitude,
        longitude: this.state.longitude
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson['response'] == 'Success') {
          this.setState({
            fetchedAddresses: responseJson['addresses'],
            isLoading: false
          })
        }
        else {
          alert(responseJson)
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  headerArea() {
    return (
      <Header title="My Addresses" navigation={this.props.navigation} />
    );
  }
  mainContentArea() {
    return (
      <ScrollView>
        <View
          style={{
            flex: 1,
            width: sliderWidth - 40,
            alignSelf: 'center',
            paddingTop: 20,
            paddingBottom: 150
          }}
        >
          <TouchableOpacity
            style={{
              width: '100%',
              borderColor: COLORS.headerColor_1,
              borderWidth: 1,
              borderRadius: 10,
              height: 50,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 10
            }}
            onPress={() => this.props.navigation.navigate('AddNewAddress', {
              latitude: this.state.latitude,
              longitude: this.state.longitude,
              phone: this.state.phone,
              type: 'add'
            })}
          >
            <Text
              style={{
                fontSize: 13,
                color: COLORS.headerColor_1,
                marginLeft: 7,
                fontWeight: 'bold'
              }}
            >
              Add New Address
            </Text>
          </TouchableOpacity>
          <View
            style={{
              width: '100%',
              marginTop: 20
            }}
          >
            <Text
              style={{
                fontSize: 19,
                fontWeight: 'bold',
                color: COLORS.black
              }}
            >All Addresses</Text>


            {
              this.state.isLoading == true ?
                <ActivityIndicator size={'large'} color={COLORS.secondary} style={{ marginTop: 10 }} />
                : this.state.fetchedAddresses == '' ?
                  <View
                    style={{
                      width: sliderWidth,
                      marginTop: 30,
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Text
                      style={{
                        ...FONTS.h3,
                        color: COLORS.primary
                      }}
                    >
                      Sorry No Addresses Found!
                    </Text>
                  </View>
                  :
                  this.state.fetchedAddresses.map((item, index) =>
                  (
                    <View
                      style={{
                        marginTop: 10,
                        width: '100%',
                        borderColor: COLORS.headerColor_1,
                        borderWidth: 1,
                        borderRadius: 10,
                        padding: 10
                      }}
                      key={index}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <Text
                          style={{
                            ...FONTS.h3,
                            fontWeight: 'bold',
                            color: COLORS.black,
                          }}
                        >
                          {item.name}
                        </Text>
                      </View>
                      <Text
                        style={{
                          ...FONTS.h4,
                          color: COLORS.black,
                        }}
                      >
                        {item.deliverto}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.h4,
                          color: COLORS.black,
                        }}
                      >
                        {item.deliverymobile}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.h4,
                          color: COLORS.black,
                        }}
                      >
                        {item.buidingnumber}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.h4,
                          color: COLORS.black,
                        }}
                      >
                        {item.fulladdress}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.h4,
                          color: COLORS.black,
                        }}
                      >
                        {item.pincode}
                      </Text>
                      <Text
                        style={{
                          ...FONTS.h4,
                          color: COLORS.black,
                        }}
                      >
                        {item.phone}
                      </Text>
                      <View
                        style={{
                          flexDirection: 'row',
                          marginTop: 15,
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <TouchableOpacity
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          onPress={() => this.setState({
                            deleteItemid: item.id,
                            deleteConfirmModal: true
                          })}
                        >
                          <Image
                            source={icons.removeicon}
                            resizeMode="contain"
                            style={{
                              width: 15,
                              height: 15,
                              tintColor: COLORS.gray
                            }}
                          />
                          <Text
                            style={{
                              fontSize: 13,
                              color: COLORS.gray,
                              marginLeft: 7
                            }}
                          >
                            Remove
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          onPress={() => this.props.navigation.navigate('AddNewAddress', {
                            latitude: item.lati,
                            longitude: item.longi,
                            phone: this.state.phone,
                            type: 'edit',
                            fullAddress: item.fulladdress,
                            buidingnumber: item.buidingnumber,
                            deliverymobile: item.deliverymobile,
                            deliverto: item.deliverto,
                            pincode: item.pincode,
                            addressName: item.name,
                            addressID: item.id
                          })}
                        >
                          <Image
                            source={icons.editicon}
                            resizeMode="contain"
                            style={{
                              width: 15,
                              height: 15,
                              tintColor: COLORS.gray
                            }}
                          />
                          <Text
                            style={{
                              fontSize: 13,
                              color: COLORS.gray,
                              marginLeft: 7
                            }}
                          >
                            Edit
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )
                  )
            }


          </View>
        </View>
      </ScrollView>
    );
  }
  render() {
    return (
      <SafeAreaView
        style={{
          flex: 1
        }}
      >
        {this.headerArea()}

        {this.mainContentArea()}

        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          //presentationStyle={'formSheet'}
          transparent={true}
          visible={this.state.deleteConfirmModal}
          onRequestClose={() => {
            console.log('closed');
            this.setState({
              deleteConfirmModal: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              height: '75%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({ deleteConfirmModal: false })}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '25%',
              paddingTop: 20,
              backgroundColor: COLORS.white,
              alignItems: 'center'
            }}>
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.body2
              }}
            >Are You Sure Want To Delete Address?</Text>
            <View
              style={{
                width: sliderWidth,
                justifyContent: 'space-between',
                paddingHorizontal: 20,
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
                onPress={() => this.handleDeleteAddress()}
              >
                <Text style={{ ...FONTS.body3, color: COLORS.white }}>Yes, Delete</Text>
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
                onPress={() => this.setState({ deleteConfirmModal: false })}
              >
                <Text style={{ ...FONTS.body3, color: COLORS.secondary }}>No, Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
}

export default MyAddresses;
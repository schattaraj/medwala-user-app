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
  Platform,
  ActivityIndicator,
  TextInput
} from 'react-native';
import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { style } from 'deprecated-react-native-prop-types/DeprecatedViewPropTypes';
import Header from './Header';
import Icon from 'react-native-vector-icons/FontAwesome';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomGooglePlaces from '../CustomGooglePlaces';
navigator.geolocation = require('react-native-geolocation-service');

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class AddNewAddress extends Component {
  constructor(props) {
    super(props);
    this.state = {
      pageName: 'takingLocation',
      latitude: this.props.route.params['latitude'] * 1,
      longitude: this.props.route.params['longitude'] * 1,
      phone: this.props.route.params['phone'],
      modalVisible: false,
      addressNameFromLatLong: '',
      addressFromLatLong: '',
      fullAddress: '',
      pincode: '',
      addressName: '',
      deliverto: '',
      buidingnumber: '',
      deliverymobile: this.props.route.params['phone'],
      addingAddress: false,
      type: this.props.route.params['type'],
      addressID: ''
    }
  }
  componentDidMount() {
    if (this.props.route.params['type'] == 'edit') {

      this.setState({
        fullAddress: this.props.route.params['fullAddress'],
        pincode: this.props.route.params['pincode'],
        addressName: this.props.route.params['addressName'],
        buidingnumber: this.props.route.params['buidingnumber'],
        deliverymobile: this.props.route.params['deliverymobile'],
        deliverto: this.props.route.params['deliverto'],
        addressID: this.props.route.params['addressID'],
      })

    }
  }
  handleConfirmLocation() {
    this.setState({
      modalVisible: true,
      addressNameFromLatLong: <ActivityIndicator size={'large'} color={COLORS.secondary} />
    })
    fetch('https://medwala.in/app_medwala/v1/reqLocationFromLatLong.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
        latitude: this.state.latitude,
        longitude: this.state.longitude
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson['response'] == 'Success') {
          this.setState({
            addressNameFromLatLong: responseJson['location_name'],
            addressFromLatLong: responseJson['location_address'],
          })
        }
        else {
          alert(responseJson);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
  handleConfirmAddress() {
    // console.log(this.state.addressName,this.state.fullAddress,this.state.pincode);
    // return false;
    if (this.state.addressName == '') {
      alert('Please Enter Address Name');
      return false;
    }
    if (this.state.fullAddress == '') {
      alert('Please Enter Street name and details');
      return false;
    }
    if (this.state.pincode == '') {
      alert('Please Enter Pincode');
      return false;
    }
    if (this.state.buidingnumber == '') {
      alert('Please Enter Building Number');
      return false;
    }
    if (this.state.deliverto == '') {
      alert('Please Enter Deliver To');
      return false;
    }
    if (this.state.deliverymobile == '') {
      alert('Please Enter Delivery Mobile Number');
      return false;
    }
    this.setState({
      addingAddress: true
    })
    fetch('https://medwala.in/app_medwala/v1/fetchUserAddesses.php?addNewAddress=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
        phone: this.state.phone,
        latitude: this.state.latitude,
        longitude: this.state.longitude,
        fullAddress: this.state.fullAddress,
        pincode: this.state.pincode,
        addressName: this.state.addressName,
        deliverto: this.state.deliverto,
        deliverymobile: this.state.deliverymobile,
        buidingnumber: this.state.buidingnumber,
        type: this.state.type,
        addressID: this.state.addressID
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        this.setState({
          addingAddress: false
        })
        if (responseJson['response'] == 'Success') {
          this.props.navigation.pop(1);
        }
        else {
          alert(responseJson)
        }

      })
      .catch((error) => {
        alert("168: "+error);
        console.log("body",{
          reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
          phone: this.state.phone,
          latitude: this.state.latitude,
          longitude: this.state.longitude,
          fullAddress: this.state.fullAddress,
          pincode: this.state.pincode,
          addressName: this.state.addressName,
          deliverto: this.state.deliverto,
          deliverymobile: this.state.deliverymobile,
          buidingnumber: this.state.buidingnumber,
          type: this.state.type,
          addressID: this.state.addressID
        });
        
      });
  }
  render() {
    if (this.state.pageName == 'searchLocation') {
      return (
        <SafeAreaView style={styles.safeArea}>
             <View style={styles.headerContainer}>
        <TouchableOpacity  onPress={() => this.setState({
                pageName: 'takingLocation'
              })}>
          <Icon name="arrow-left" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search Location</Text>
      </View>
       <View style={styles.searchContainer}>
        <CustomGooglePlaces
          onPlaceSelect={(place) => {
            this.setState({
              latitude: place.location.lat,
              longitude: place.location.lng,
              pageName: 'takingLocation'
            })
          }}
        />
      </View>   
        </SafeAreaView>
      );
    }
    if (this.state.pageName == 'takingLocation') {
      return (
        <SafeAreaView
          style={{
            flex: 1,
          }}
        >

          {/* <View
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
                            Select Exact Delivery Location
                        </Text>
                    </View> */}
          <Header title="Select Exact Delivery Location" navigation={this.props.navigation} />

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
          />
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
          <View
            style={{
              height: 100,
              width: sliderWidth,
              backgroundColor: COLORS.white
            }}
          >
            <TouchableOpacity
              style={{
                width: sliderWidth,
                alignItems: 'center',
                justifyContent: 'center',
                marginVertical: 10
              }}
              onPress={() => this.setState({
                pageName: 'searchLocation'
              })}
            >
              <Text
                style={{
                  color: COLORS.black
                }}
              >
                Want To Change Location? <Text style={{
                  color: COLORS.secondary
                }} >Click Here</Text>
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                width: sliderWidth - 80,
                backgroundColor: COLORS.yellow,
                height: 50,
                borderRadius: 10,
                marginBottom: Platform.OS === 'ios' ? sliderHeight * 0.07 : 15,
                paddingHorizontal: 10,
                paddingVertical: 2,
                alignSelf: 'center',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onPress={() => this.handleConfirmLocation()}
            >
              <Text
                style={{
                  ...FONTS.h2,
                  color: COLORS.black,
                  marginLeft: 7,
                  fontWeight: 'bold'
                }}
              >
                Confirm Location
              </Text>
            </TouchableOpacity>
          </View>
          <Modal
            animationType="slide"
            style={{
              backgroundColor: 'white',
            }}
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
                height: '30%',
                marginTop: 'auto',
                backgroundColor: 'rgba(0,0,0,0.3)'
              }}
              onPress={() => this.setState({
                modalVisible: false
              })}
            >
            </TouchableOpacity>
            <View
              style={{
                height: '70%',
                marginTop: 'auto',
                backgroundColor: COLORS.white,
                paddingHorizontal: 20,
                paddingVertical: 20
              }}>
              <ScrollView>
                <View
                  style={{
                    backgroundColor: COLORS.lightGray1,
                    padding: 10,
                    borderRadius: 10
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.black,
                      fontWeight: 'bold',
                      ...FONTS.h2
                    }}
                  >
                    {this.state.addressNameFromLatLong}
                  </Text>
                  <Text
                    style={{
                      color: COLORS.gray,
                      fontWeight: 'bold',
                      ...FONTS.body3
                    }}
                  >
                    {this.state.addressFromLatLong}
                  </Text>
                </View>
                <Text
                  style={{
                    color: COLORS.black,
                    ...FONTS.body3,
                    marginTop: 10
                  }}
                >
                  Enter Address Details
                </Text>
                <Text
                  style={styles.headingtext}
                >Address Type</Text>
                {/* <TextInput
                  style={styles.inputcss}
                  placeholder='Enter Address Type'
                  placeholderTextColor={COLORS.gray}
                  autoCorrect={false}
                  value={this.state.addressName}
                  onChangeText={(text) => this.setState({ addressName: text })}
                  maxLength={20}
                /> */}
                <View
                  style={{
                    flexDirection: 'row',
                    marginTop: 10
                  }}
                >
                  <TouchableOpacity
                    // style={{
                    //   alignItems: 'center',
                    //   justifyContent: 'center',
                    //   padding: 3,
                    //   backgroundColor: COLORS.yellow,
                    //   borderRadius: 7,
                    //   marginRight: 10
                    // }}
                    style={this.state.addressName === 'Home' ? styles.activeButton : styles.inactiveButton}
                    onPress={() => this.setState({
                      addressName: 'Home'
                    })}
                  >
                     {/* <Image
                source={icons.homeSvg}
                resizeMode="contain"
                style={{
                  width: 20,
                  height: 20,
                  tintColor: COLORS.black,
                  marginRight: 4
                }}
              /> */}
               <Icon name="home" size={20} color={COLORS.black} style={{marginRight:6}}/>
                    <Text
                      style={{
                        color: COLORS.black,
                        ...FONTS.body4
                      }}
                    >
                      Home
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    // style={{
                    //   alignItems: 'center',
                    //   justifyContent: 'center',
                    //   padding: 3,
                    //   backgroundColor: COLORS.yellow,
                    //   borderRadius: 7
                    // }}
                    style={this.state.addressName === 'Work' ? styles.activeButton : styles.inactiveButton}
                    onPress={() => this.setState({
                      addressName: 'Work'
                    })}
                  >
                    {/* <Image
                source={icons.suitCase}
                resizeMode="contain"
                style={{
                  width: 20,
                  height: 20,
                  tintColor: COLORS.black,
                  marginRight: 5
                }}
              /> */}
              <Icon name="briefcase" size={18} color={COLORS.black} style={{marginRight:6}}/>
                    <Text
                      style={{
                        color: COLORS.black,
                        ...FONTS.body4
                      }}
                    >
                      Work
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text
                  style={styles.headingtext}
                >Deliver To</Text>
                <TextInput
                  style={styles.inputcss}
                  placeholder='Deliver to'
                  placeholderTextColor={COLORS.gray}
                  autoCorrect={false}
                  value={this.state.deliverto}
                  onChangeText={(text) => this.setState({ deliverto: text })}
                />
                <Text
                  style={styles.headingtext}
                >Receiver's Phone</Text>
                <TextInput
                  style={styles.inputcss}
                  placeholder='Mobile Number'
                  placeholderTextColor={COLORS.gray}
                  autoCorrect={false}
                  value={this.state.deliverymobile}
                  onChangeText={(text) => this.setState({ deliverymobile: text })}
                />
                <Text
                  style={styles.headingtext}
                >Enter Building Name/Number</Text>
                <TextInput
                  style={styles.inputcss}
                  placeholder='Enter Building Name/Number'
                  placeholderTextColor={COLORS.gray}
                  autoCorrect={false}
                  value={this.state.buidingnumber}
                  onChangeText={(text) => this.setState({ buidingnumber: text })}
                />
                <Text
                  style={styles.headingtext}
                >Enter Street Name</Text>
                <TextInput
                  style={styles.inputcss}
                  placeholder='Enter Street Name'
                  placeholderTextColor={COLORS.gray}
                  autoCorrect={false}
                  value={this.state.fullAddress}
                  onChangeText={(text) => this.setState({ fullAddress: text })}
                />
                <Text
                  style={styles.headingtext}
                >Enter Pincode</Text>
                <TextInput
                  style={styles.inputcss}
                  placeholder='Enter Pincode'
                  placeholderTextColor={COLORS.gray}
                  autoCorrect={false}
                  value={this.state.pincode}
                  onChangeText={(text) => this.setState({ pincode: text })}
                  keyboardType='numeric'
                  maxLength={6}
                />
                {
                  this.state.addingAddress == true ?
                    <View
                      style={{
                        marginTop: 20,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        alignSelf: 'center'
                      }}
                    >
                      <ActivityIndicator size="large" color={COLORS.secondary} />
                      <Text style={{ ...FONTS.body3, color: COLORS.secondary, marginLeft: 10 }}>Give Us A Sec Please..</Text>
                    </View>
                    :
                    <TouchableOpacity
                      style={{
                        width: '100%',
                        backgroundColor: COLORS.yellow,
                        height: 50,
                        borderRadius: 10,
                        marginBottom: Platform.OS === 'ios' ? sliderHeight * 0.07 : 15,
                        paddingHorizontal: 10,
                        paddingVertical: 2,
                        alignSelf: 'center',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginTop: 20
                      }}
                      onPress={() => this.handleConfirmAddress()}
                    >
                      <Text
                        style={{
                          ...FONTS.h2,
                          color: COLORS.black,
                          marginLeft: 7,
                          fontWeight: 'bold'
                        }}
                      >
                        Confirm Address
                      </Text>
                    </TouchableOpacity>
                }

              </ScrollView>
            </View>
          </Modal>
        </SafeAreaView>
      );
    }
  }
}

export default AddNewAddress;

const styles = StyleSheet.create({
  headingtext: {
    color: COLORS.black,
    ...FONTS.body4,
    marginTop: 10
  },
  inputcss: {
    color: COLORS.black,
    fontSize: 13,
    borderColor: COLORS.gray,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10
  },
  activeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    paddingHorizontal:16,
    backgroundColor:'#79c6e7',
    borderColor:'#79c6e7',
    borderRadius: 7,
    borderWidth:1,
    borderRadius: 7,
    marginRight: 10,
    fontWeight:'bold',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 3,

    // Elevation for Android
    elevation: 5,
    flexDirection:'row'
  },
  inactiveButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    paddingHorizontal:16,
    backgroundColor: '#fff',
    borderColor:'#d9d9d9',
    borderWidth:1,
    borderRadius: 7,
    marginRight: 10,
    shadowColor: '#aeaeae',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 3,

    // Elevation for Android
    elevation: 5,
    flexDirection:'row',
    alignItems:'center'
  },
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
})
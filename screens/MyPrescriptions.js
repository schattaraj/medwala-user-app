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
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import Header from './Header';

import { dummyData, COLORS, SIZES, FONTS, icons, images } from "../constants"
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { SafeAreaView } from 'react-native-safe-area-context';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class MyPrescriptions extends Component {
  constructor(props) {
    super(props);
    this.state = {
      fetchedPrescriptopns: [],
      phone: this.props.route.params['phone'],
      isLoading: true,
      prescriptionRenameModal: false,
      prescriptionReName: '',
      prescriptionReNameId: '',
      changingName: false
    }
  }
  componentDidMount() {
    this.props.navigation.addListener('focus', () => {
      this.getPrescriptions();
    });
  }
  changePrescriptionName(presname, presid) {
    this.setState({
      changingName: true
    })
    fetch('https://medwala.in/app_medwala/v1/fetchAllUserPrescriptions.php?renamePrescription=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: '71x6e7e26x712ny189z2a9ue8ankcneozldjsi',
        presid: this.state.prescriptionReNameId,
        presname: this.state.prescriptionReName
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log(responseJson)
        this.setState({
          prescriptionRenameModal: false,
          changingName: false
        })

        if (responseJson == 'done') {
          this.getPrescriptions();
        }
        else {
          alert(responseJson)
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  getPrescriptions() {
    fetch('https://medwala.in/app_medwala/v1/fetchAllUserPrescriptions.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: '8237rx9823r79n83892krxu3u29rasu32nu823brmxy23',
        phone: this.state.phone
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        //console.log(responseJson)
        if (responseJson == 'nodata') {
          this.setState({ fetchedPrescriptopns: [], isLoading: false });
        }
        else {
          this.setState({ fetchedPrescriptopns: responseJson, isLoading: false });
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  getHeader() {
    return (
      <Header title="My Prescriptions" navigation={this.props.navigation} />
    );
  }
  maincontent() {
    return (
      <ScrollView
        style={{
          width: sliderWidth,
          paddingHorizontal: 20,
          paddingVertical: 20
        }}
      >
        {
          this.state.fetchedPrescriptopns == '' ?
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
            this.state.fetchedPrescriptopns.map((item, index) =>
            (
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingBottom: 15,
                  borderBottomColor: COLORS.gray,
                  borderBottomWidth: 1,
                  justifyContent: 'space-between',
                  marginBottom: 15
                }}
                key={index}
                onPress={() => this.props.navigation.navigate('ViewPrescription', {
                  quoteid: item.quoteid,
                  precriptionid: item.id,
                  prescriptionName: item.name
                })}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'center'
                  }}
                >
                  <Text
                    style={{
                      fontWeight: 'bold',
                      color: COLORS.black,
                      ...FONTS.body3
                    }}
                  >{item.name}</Text>
                  <TouchableOpacity
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: 5
                    }}
                    onPress={() => this.setState({
                      prescriptionReName: item.name,
                      prescriptionReNameId: item.id,
                      prescriptionRenameModal: true
                    })}
                  >
                    <Image
                      source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/edit-icon-png-3602.png' }}
                      resizeMode="contain"
                      style={{
                        width: 15,
                        height: 15,
                        tintColor: COLORS.gray
                      }}
                    />
                  </TouchableOpacity>
                </View>
                <Image
                  style={{
                    height: 20,
                    width: 20,
                    tintColor: COLORS.black
                  }}
                  source={icons.right_arrow}
                />
              </TouchableOpacity>
            )
            )
        }

      </ScrollView>
    )
  }
  render() {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white
        }}
      >
        {this.getHeader()}

        {this.state.isLoading == true ?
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
          this.maincontent()
        }
        <TouchableOpacity
          onPress={() => this.props.navigation.navigate('AddNewPrescription', {
            phone: this.state.phone
          })}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: 60,
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <LinearGradient
            colors={[COLORS.primary, COLORS.secondary]}
            style={{
              width: '100%',
              height: 70,
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <Text
              style={{
                color: COLORS.white,
                ...FONTS.h3,
                fontWeight: 'bold'
              }}
            >
              Add New Prescription
            </Text>
          </LinearGradient>
        </TouchableOpacity>
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          transparent={true}
          visible={this.state.prescriptionRenameModal}
          onRequestClose={() => {
            this.setState({
              prescriptionRenameModal: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              height: '75%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({
              prescriptionRenameModal: false
            })}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '25%',
              marginTop: 'auto',
              backgroundColor: COLORS.white
            }}>
            <View
              style={{
                width: '100%',
                flexDirection: 'row',
                marginTop: 15,
                justifyContent: 'space-between',
                paddingHorizontal: 17,
                flexWrap: 'wrap'
              }}
            >
              <TextInput
                value={this.state.prescriptionReName}
                style={{
                  height: 50,
                  width: sliderWidth - 40,
                  alignSelf: 'center',
                  marginTop: 5,
                  borderWidth: 1,
                  padding: 10,
                  backgroundColor: 'white',
                  borderRadius: 10,
                  ...FONTS.h3,
                  color: COLORS.black
                }}
                placeholder='Enter Prescription Name'
                placeholderTextColor='grey'
                maxLength={30}
                onChangeText={(text) =>
                  this.setState({
                    prescriptionReName: text
                  })
                }
                autoCorrect={false}
              />
              {
                this.state.changingName == false ?
                  <TouchableOpacity
                    style={{
                      marginTop: 30,
                      height: 50,
                      width: '100%',
                      backgroundColor: COLORS.secondary,
                      borderRadius: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      alignSelf: 'center',
                      width: sliderWidth - 40,
                    }}
                    onPress={() => this.changePrescriptionName(this.state.prescriptionReName, this.state.prescriptionReNameId)}
                  >
                    <Text
                      style={{
                        color: COLORS.white,
                        ...FONTS.h2
                      }}
                    >
                      Submit
                    </Text>
                  </TouchableOpacity>
                  :
                  <View
                    style={{
                      width: '100%',
                      alignItems: 'center'
                    }}
                  >
                    <ActivityIndicator size={'large'} color={COLORS.secondary}
                      style={{
                        alignSelf: 'center',
                        marginTop: 15
                      }}
                    />
                  </View>

              }
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
}

export default MyPrescriptions;
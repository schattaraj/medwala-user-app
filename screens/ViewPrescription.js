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
  SafeAreaView
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import { dummyData, COLORS, SIZES, FONTS, icons, images } from "../constants"
import ImageView from "react-native-image-viewing";

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class ViewPrescription extends Component {
  constructor(props) {
    super(props);
    this.state = {
      quoteid: this.props.route.params['quoteid'],
      precriptionid: this.props.route.params['precriptionid'],
      prescriptionName: this.props.route.params['prescriptionName'],
      images: [],
      loadingImages: 0,
      visible: false,
      deleteConfirmModal: false,
      imageIndex: 0
    }
  }
  componentDidMount() {
    this.getPrescriptionPhotos()
  }
  handleRemoveImage() {
    fetch('https://medwala.in/app_medwala/v1/fetchAllUserPrescriptions.php?DeletePrescription=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'c7n2c8723yx72ym8923u8m92xm833du28d',
        precriptionid: this.state.precriptionid
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson == 'Success') {
          this.props.navigation.pop(1);
        }
        else {
          alert(responseJson)
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  getPrescriptionPhotos() {
    this.setState({
      images: [],
      loadingImages: 0
    })
    fetch('https://medwala.in/app_medwala/v1/fetchAllUserPrescriptions.php?getPrescriptionPhotos=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'mc8w489tmc7tm839389mu3mu8ux9348mu3',
        quoteid: this.state.quoteid
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        responseJson.forEach(element => {

          this.setState({
            images: [
              ...this.state.images,
              {
                uri: element,
              }
            ]
          })

        });

      })
      .catch((error) => {
        alert(error);
      });
  }
  getHeader() {
    return (
      <LinearGradient
        colors={[COLORS.primary, COLORS.secondary]}
        style={{
          width: '100%',
          height: 50,
          flexDirection: 'row',
          paddingHorizontal: 20,
          alignItems: 'center',
          //justifyContent: 'space-between'
        }}
      >
        <TouchableOpacity
          onPress={() => this.props.navigation.goBack()}
        >
          <Image
            source={icons.back_arrow}
            resizeMode="cover"
            style={{
              width: 20,
              height: 20,
              tintColor: COLORS.white,
            }}
          />
        </TouchableOpacity>
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: 10
          }}
        >
          <Text
            style={{
              color: COLORS.white,
              ...FONTS.h3,
              fontWeight: 'bold'
            }}
          >
            {this.state.prescriptionName}
          </Text>
        </View>
      </LinearGradient>
    );
  }
  maincontent() {
    return (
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
          this.state.images.map((item, index) =>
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
                visible: true,
                imageIndex: index
              })}

            >
              <Image
                style={{
                  height: sliderWidth / 2.3,
                  width: sliderWidth / 2.3,
                }}
                //onLoadStart={() => console.log('Loading Started_'+index)}
                onLoadEnd={() => this.setState({
                  loadingImages: this.state.loadingImages + 1,
                })}
                source={{ uri: item.uri }}
                resizeMode='cover'
              />
            </TouchableOpacity>
          )
          )
        }
        {
          this.state.loadingImages < this.state.images.length ?
            <View
              style={{
                position: "absolute",
                height: sliderHeight - 60,
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                opacity: 0.3,
                backgroundColor: "black",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ActivityIndicator size={'large'} color={COLORS.secondary} />
            </View>
            :
            <></>
        }
      </View>
    )
  }
  render() {
    return (
      <>
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: COLORS.white
          }}
        >
          {this.getHeader()}

          {this.maincontent()}
          <View
            style={{
              width: sliderWidth,
              height: 60,
              backgroundColor: COLORS.white,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <TouchableOpacity
              style={{
                alignItems: 'center',
                flexDirection: 'row',
              }}
              onPress={() => this.setState({
                deleteConfirmModal: true
              })}
            >
              <Text
                style={{
                  color: COLORS.secondary,
                  fontWeight: '800'
                }}
              >Remove Prescription</Text>
              <Image
                source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/Flat_cross_icon.svg.png' }}
                resizeMode='contain'
                style={{
                  width: 20,
                  height: 20,
                  marginLeft: 7
                }}
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
        <ImageView
          images={this.state.images}
          imageIndex={this.state.imageIndex}
          visible={this.state.visible}
          onRequestClose={() => this.setState({
            visible: false
          })}
        />
        <SafeAreaView>
          <Modal
            animationType="slide"
            style={{
              backgroundColor: 'white',
            }}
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
                height: '80%',
                marginTop: 'auto',
                backgroundColor: 'rgba(0,0,0,0.3)'
              }}
              onPress={() => this.setState({ deleteConfirmModal: false })}
            >
            </TouchableOpacity>
            <View
              style={{
                height: '20%',
                paddingTop: 10,
                backgroundColor: COLORS.white,
                alignItems: 'center'
              }}>
              <Text
                style={{
                  color: COLORS.black,
                  ...FONTS.body3
                }}
              >Are You Sure Want To Delete Prescription?</Text>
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
                  onPress={() => this.handleRemoveImage()}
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
      </>
    );
  }
}

export default ViewPrescription;
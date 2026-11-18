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
  SafeAreaView,
  ColorPropType
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import GlobalContext from '../GlobalState'

import { COLORS, SIZES, FONTS, icons, images } from "../constants"

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class Notifications extends Component {
  static contextType = GlobalContext;
  constructor(props) {
    super(props);
    this.state = {
      phone: this.props.route.params['phone'],
      notifications: []
    };
  }
  componentDidMount() {    
    this.getNotifications();
  }
  getNotifications(){
    fetch('https://medwala.in/app_medwala/v1/vendor-getUserNotification.php', {
      // fetch('https://medwala.in/app_medwala/v1/reqNotifications.php', {
        method: 'post',
        header: {
          'Accept': 'application/json',
          'Content-type': 'application/json'
        },
        body: JSON.stringify({
          reqId: 'ytq8ghvx6wrs7a1zloq3jnkdcu9pfbmwz0x#',
          // reqId: 'asunydfnuwnx7ffyu3ry7rmx8fwmq3098d30q9xrm8u',
          phone: this.state.phone
        })
      })
        .then((response) => response.json())
        .then((responseJson) => {
          if(responseJson?.notification){
          this.setState({
            notifications: responseJson.notification,
          })
          }
          else{
            this.setState({
              notifications: responseJson,
            })
          }
         
        })
        .catch((error) => {
          alert(error);
        });
        this.updateNotificationStatus()
  }
  updateNotificationStatus(){
    console.log("this.state.phone--69",this.state.phone);
    
    fetch('https://medwala.in/app_medwala/v1/vendor-getUserNotification.php', {
        method: 'post',
        header: {
          'Accept': 'application/json',
          'Content-type': 'application/json'
        },
        body: JSON.stringify({
          reqId: 'z9qv6bnx4j7w5s8h0r3a2vyt8o0fmd1lzp#',
          phone: this.state.phone
        })
      })
        .then((response) => response.json())
        .then((responseJson) => {
         console.log("Update Notification - ",responseJson);    
         if (responseJson['response'] == 'Success') {
          const countUnread = responseJson['notification']?.filter(
            (item) => item.status == 'unread'
          )?.length;
          this.context.setNotifications(countUnread)
          console.log('Count', countUnread);
        }       
        })
        .catch((error) => {
          alert(error);
        });
  }
  handleNotification(item){
    this.props.navigation.navigate("MyOrders",{phone:this.props.route.params['phone']})
  }
  transactionHistory() {
    return (
      <View
        style={{
          marginHorizontal: SIZES.padding,
          marginTop: 10
        }}
      >
        {
          this.state.notifications.map((item, index) =>
          (

            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: SIZES.base,
                borderBottomColor: COLORS.gray,
                borderBottomWidth: 0.5
              }}
              key={index}
              onPress={() => this.handleNotification(item)}
            >
              {
                item.pic &&
<Image
                source={{ uri: item.pic }}
                style={{
                  width: 30,
                  height: 30,
                }}
              />
              }
              

              <View style={{ flex: 1, marginLeft: SIZES.radius }}>
                <Text style={{ ...FONTS.h3, color: COLORS.black }}>{item.title}</Text>
                <Text style={{ color: COLORS.gray, ...FONTS.body4 }}>{item.description}</Text>
              </View>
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
          backgroundColor: COLORS.white,
        }}
      >
        <LinearGradient
          colors={[COLORS.primary, COLORS.secondary]}
          style={{
            width: '100%',
            height: 50,
            flexDirection: 'row',
            paddingHorizontal: 20,
            alignItems: 'center'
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
                tintColor: COLORS.white
              }}
            />
          </TouchableOpacity>
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              width: sliderWidth - 70,
            }}
          >
            <Text
              style={{
                color: COLORS.white,
                ...FONTS.h3,
                fontWeight: 'bold'
              }}
            >
              Notifications
            </Text>
          </View>

        </LinearGradient>
        <ScrollView
          style={{
            flex: 1,
            //backgroundColor:'black'
          }}
        >
          {this.transactionHistory()}
        </ScrollView>
      </SafeAreaView>
    )
  }
}

export default Notifications;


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

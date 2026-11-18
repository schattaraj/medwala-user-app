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
import { WebView } from 'react-native-webview';
import LinearGradient from 'react-native-linear-gradient'
import Header from './Header';

import { dummyData, COLORS, SIZES, FONTS, icons, images } from "../constants"
import { SafeAreaView } from 'react-native-safe-area-context';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class SupportChat extends Component {
  constructor(props) {
    super(props);
    this.state = {
      modalVisible: true
    };
  }
  componentDidMount() {
    setTimeout(function () {
      this.turnOffLoader();
    }.bind(this), 6000);
  }
  turnOffLoader() {
    this.setState({
      modalVisible: false
    })
  }
  getHeader() {
    return (
      <Header title="Need Support" navigation={this.props.navigation} />
    );
  }
  supportData() {
    return (
      <WebView source={{ uri: 'https://medwala.in/app_medwala/v1/supportpage.php' }} />
    );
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
        {this.supportData()}
      </SafeAreaView>
    )
  }
}

export default SupportChat;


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

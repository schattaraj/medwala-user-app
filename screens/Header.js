import React, { Component } from 'react';
import { Image, StyleSheet, Text, View, Dimensions } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { COLORS, FONTS, icons } from '../constants';
import LinearGradient from 'react-native-linear-gradient'

const sliderWidth = Dimensions.get('window').width;
const sliderHeight = Dimensions.get('window').height;

class Header extends Component {
      handleCustomBack = () => {
        const { navigation } = this.props;
        const currentRoute = navigation?.getState?.()?.routes?.[navigation?.getState?.()?.index]?.name;
        console.log("Current Route:", currentRoute);
        if (navigation) {
          if (navigation.canGoBack()) {
            console.log("Going Back");
            navigation.goBack();
          } else {
            console.log("Not Going Back");
            // If no back stack, navigate/reset to HomeScreen
            navigation.reset({
              index: 0,
              routes: [{ name: 'HomeScreen' }],
            });
          }
          return true; 
        }
        return false;
      };
  render() {
    const { title, navigation, page } = this.props;
    return (
        <LinearGradient
        colors={[COLORS.headerColor_1, COLORS.headerColor_2]}
        style={{
            width: '100%',
            height: 50,
            flexDirection: 'row',
            paddingHorizontal: 20,
            alignItems: 'center'
        }}
    >
        <TouchableOpacity
            style={{
                flexDirection: 'row',
                alignItems: 'center'
            }}
            onPress={this.handleCustomBack}
        >
            <Image
                source={icons.back_arrow}
                resizeMode="cover"
                style={{
                    width: 20,
                    height: 20,
                    tintColor: COLORS.gray,
                }}
            />
            <Text
                style={{
                    color: COLORS.gray,
                    ...FONTS.h3,
                    fontWeight: 'bold',
                    marginLeft: 10
                }}
            >
                {title}
            </Text>
        </TouchableOpacity>
    </LinearGradient>
    );
  }
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
    borderBottomWidth: 2,
    paddingHorizontal: 20,
    alignItems: 'center',
    flexDirection: 'row',
  },
  usericon: {
    borderRadius: 25,
    backgroundColor: COLORS.white,
    width: 32,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    overflow: 'hidden',
  },
});

export default Header;

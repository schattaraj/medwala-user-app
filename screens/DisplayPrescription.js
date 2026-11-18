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
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient'

import { COLORS, SIZES, FONTS, icons, images } from "../constants"

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class DisplayPrescription extends Component {
    constructor(props) {
        super(props);
        this.state = {

        }
    }
    headerArea() {
        return (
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
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center'
                    }}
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
                    <Text
                        style={{
                            color: COLORS.white,
                            ...FONTS.h3,
                            fontWeight: 'bold',
                            marginLeft: 10
                        }}
                    >
                        Go Back
                    </Text>
                </TouchableOpacity>
            </LinearGradient>
        );
    }
    handleRemoveImage(){
        this.props.navigation.goBack();
        this.props.route.params.removeImage(this.props.route.params['uniqid'])
    }
    render() {
        return (
            <SafeAreaView
                style={{
                    flex: 1
                }}
            >
                {this.headerArea()}
                <Image
                    source={{ uri: this.props.route.params['imageurl'] }}
                    resizeMode='contain'
                    style={{
                        flex: 1,
                        width: sliderWidth,
                        height: '70%',
                    }}
                />
                <View
                    style={{
                        width: sliderWidth,
                        height: 60,
                        backgroundColor: COLORS.white,
                        alignItems:'center',
                        justifyContent:'center'
                    }}
                >
                    <TouchableOpacity
                        style={{
                            alignItems: 'center',
                            flexDirection: 'row',
                        }}
                        onPress={() => this.handleRemoveImage()}
                    >
                        <Text
                            style={{
                                color:COLORS.black,
                                fontWeight:'800'
                            }}
                        >Remove</Text>
                        <Image
                            source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Flat_cross_icon.svg/1024px-Flat_cross_icon.svg.png' }}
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
        );
    }
}

export default DisplayPrescription;
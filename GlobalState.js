import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, Component } from 'react';

export const GlobalContext = createContext();

export class GlobalProvider extends Component {
  constructor(props) {
    super(props);
    this.state = {
      user: null, // Example global state
      theme: 'light',
      notifications:0
    };
  }

  setUser = (user) => {
    this.setState({ user });
  };

  setTheme = (theme) => {
    this.setState({ theme });
  };
  setNotifications = (notifications) =>{
    this.setState({ notifications });
  }
  componentDidMount(){
    this.fetchNotification()
  }
  // async fetchNotification(){
  //   try {
  //     const userfetch = await AsyncStorage.getItem('user');
  //     const { phone } = JSON.parse(userfetch);
  //     console.log("fetchNotification--", userfetch);
  
  //     const response = await fetch('https://medwala.in/app_medwala/v1/vendor-getUserNotification.php', {
  //       method: 'POST',
  //       headers: {
  //         'Accept': 'application/json',
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify({
  //         reqId: 'ytq8ghvx6wrs7a1zloq3jnkdcu9pfbmwz0x#',
  //         phone: phone,
  //       }),
  //     });
  
  //     const responseJson = await response.json();
  //     if (responseJson['response'] === 'Success') {
  //       const countUnread = responseJson['notification']?.filter(item => item.status === "unread")?.length;
  //       console.log("Count", countUnread);
  //       if (countUnread > 0) {
  //         this.setState({ notifications: countUnread });
  //       }
  //     }
  //     console.log("notifications-----------", responseJson);
  //   } catch (error) {
  //     console.error(error);
  //     alert(error);
  //   }
  // }
  fetchNotification = async () => {
    const userfetch = await AsyncStorage.getItem('user');
    const { phone } = JSON.parse(userfetch) || {phone : null};
    if(!phone) return;
    console.log("fetchNotification--", userfetch);
    fetch('https://medwala.in/app_medwala/v1/vendor-getUserNotification.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json',
      },
      body: JSON.stringify({
        reqId: 'ytq8ghvx6wrs7a1zloq3jnkdcu9pfbmwz0x#',
        phone: phone,
      }),
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson['response'] == 'Success') {
          const countUnread = responseJson['notification']?.filter(
            (item) => item.status == 'unread'
          )?.length;
          console.log('Count', countUnread);
          if (countUnread > 0) {
            this.setState({ notifications: countUnread });
          }
        }
      })
      .catch((error) => {
        console.log(error);
        alert(error);
      });
  };
  render() {
    return (
      <GlobalContext.Provider
        value={{
          ...this.state,
          setUser: this.setUser,
          setTheme: this.setTheme,
          fetchNotification: this.fetchNotification,
          setNotifications:this.setNotifications
        }}
      >
        {this.props.children}
      </GlobalContext.Provider>
    );
  }
}

export default GlobalContext;

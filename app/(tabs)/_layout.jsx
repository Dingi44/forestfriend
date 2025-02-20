import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Entypo from '@expo/vector-icons/Entypo';

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen 
        name="home"
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />
        }}
      />

      <Tabs.Screen 
        name="favorite"
        options={{
          title: 'Favourite',
          headerShown: false,
          tabBarIcon: ({ color }) => <MaterialIcons name="favorite" size={24} color={color} />
        }}
      />

      <Tabs.Screen 
        name="explore"
        options={{
          title: 'Explore',
          headerShown: false,
          tabBarIcon: ({ color }) => <FontAwesome6 name="magnifying-glass" size={24} color={color} />
        }}
      />

      <Tabs.Screen 
        name="profile"
        options={{
          title: 'My tree',
          headerShown: false,
          tabBarIcon: ({ color }) => <Entypo name="tree" size={24} color={color} />
        }}
      />

      {/* <Tabs.Screen 
        name="carbon-footprint" 
        options={{ 
          title: 'CO₂ Tracker', 
          headerShown: false,
          tabBarIcon: ({ color }) => <Ionicons name="leaf" size={24} color={color} /> 
        }}
      /> */}
    
     <Tabs.Screen 
  name="tree-encyclopedia"
  options={{ 
    title: 'Encyclopedia', 
    headerShown: false, 
    tabBarIcon: ({ color }) => <Ionicons name="book-outline" size={24} color={color} /> 
  }}
/> 

{/* <Tabs.Screen 
  name="eco-quiz" 
  options={{ 
    title: 'Eco Quiz', 
    headerShown: false, 
    tabBarIcon: ({ color }) => <FontAwesome6 name="brain" size={24} color={color} /> 
  }}
/> */}


    </Tabs>
  );
}

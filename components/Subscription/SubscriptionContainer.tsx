import React from 'react'
import Menubar from '../Menubar/Menubar'
import SubscriptionsPage from './Subscription'

const SubscriptionContainer = () => {
  return (
    <div
      className='w-full min-h-screen p-[10px] 1050px:p-[30px] pb-12 bg-[#e5e5e5] relative'>

      <Menubar pagename={'Subscriptions'} />

      <SubscriptionsPage />

    </div>
  )
}

export default SubscriptionContainer
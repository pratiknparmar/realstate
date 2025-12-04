'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import ManageLIstingCard from '@/components/ManageListingCard'
import api from '@/lib/axios'
import DesktopMessageNavbar from '@/components/DesktopMessageNavbar'

interface Listing {
  _id: string
  location: string
  streetName:string
  nearestIntersection:string
  createdAt: string
  images: string[]
  monthlyPrice: number
  isRented: boolean
}

export default function ManageListingPage() {
  const router = useRouter()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [rentedChanged, setRentedChanged] = useState(0)

  const handleRentedChange = () => {
    setRentedChanged(rentedChanged + 1)
  }

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await api.get('/api/rentals/user/mylistings')
        const data = response.data.data || []
        console.log(response)
        if (data.length === 0) {
          router.replace('/create-listing')
          return
        }
        setListings(response.data.data || [])
      } catch (error) {
        console.error('Failed to fetch listings:', error)
      } finally {
        setTimeout(() => {
          setLoading(false)
        }, 500);
      }
    }

    fetchListings()
  }, [rentedChanged])

  if (loading) return (
    <div className="flex justify-center items-center p-12 h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
    </div>
  )

  return (
    <div className="flex flex-col bg-[#1F1F21] min-h-screen">
      {/* Black Header */}
      <div>
        <DesktopMessageNavbar />
      </div>
      <div className=" block md:hidden flex px-4 items-center py-4 justify-between relative">
        {/* Left side: Back button */}
        <div className="z-10">
          <button
            onClick={() => router.push('/profile')}
            className=""
          >
            <Image src={'/icons/backbuttonn.svg'} alt="back" height={32} width={32} className='md:hidden' />
            <p className='text-white hidden md:block'>Back</p>
          </button>
        </div>

        {/* Center: Title absolutely centered */}
        <div className="absolute left-0 right-0 flex justify-center pointer-events-none">
          <h1 className="text-sm text-white font-medium md:hidden text-center">Manage listing</h1>
        </div>
      </div>


      {/* Main Content */}
      <main className="flex-1 bg-white rounded-t-3xl overflow-y-auto py-4 pb-32 min-h-0">
        <div className="max-w-2xl md:max-w-full mx-auto px-4 py-6 space-y-4">
          {loading && <p className="text-center text-gray-500">Loading listings...</p>}

          {!loading && listings.length === 0 && (
            <p className="text-center text-gray-500">No listings found.</p>
          )}

          <div className='md:flex md:w-full md:flex-wrap gap-8 space-y-5'>
            {!loading && listings &&
              listings
                .map((listing) => (
                  <ManageLIstingCard
                    key={listing._id}
                    streetName={listing.streetName}
                    nearestIntersection={listing.nearestIntersection}
                    address={listing.location}
                    date={new Date(listing.createdAt)}
                    images={listing.images}
                    price={listing.monthlyPrice}
                    propertyId={listing._id}
                    isRented={listing.isRented}
                    onRentedChange={handleRentedChange}
                    onEditListing={() => router.push(`/edit-listing/${listing._id}`)}
                  />
                ))}
          </div>
        </div>
      </main>

      {/* Bottom Button */}
      <div className="fixed bottom-0 left-0 w-full bg-white p-4">
        <button
          onClick={() => router.push('/create-listing')}
          type="button"
          className=" md:hidden w-full bg-black text-white py-3 rounded-full text-center font-medium hover:opacity-90 transition"
        >
          Create new listing
        </button>
      </div>
    </div>
  )
}

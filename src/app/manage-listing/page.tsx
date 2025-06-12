'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import ManageLIstingCard from '@/components/ManageListingCard'
import api from '@/lib/axios'

interface Listing {
  _id: string
  location: string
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
        console.log(response)
        setListings(response.data.data || [])
      } catch (error) {
        console.error('Failed to fetch listings:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchListings()
  }, [rentedChanged])

  return (
    <div className="flex flex-col bg-[#1F1F21] min-h-screen">
      {/* Black Header */}
      <div className="flex px-4 items-center py-4">
        <button
          onClick={() => router.back()}
          className="p-2 md:px-6 md:py-2 rounded-full hover:bg-gray-800/50 transition bg-[#353537] text-md font-normal"
        >
          <Image src={'/icons/backbuttonn.svg'} alt="back" height={32} width={32} className='md:hidden' />
          <p className=' text-white hidden md:block'>Back</p>
        </button>
        <button
          onClick={() => router.push('/create-listing')}
          type="button"
          className=" bg-[#0A84FF] text-white  rounded-full text-center hover:opacity-90 transition flex items-center justify-center absolute left-1/2 transform -translate-x-1/2 px-8 md:px-[5rem] py-1 md:py-2 md:text-base"
        >
          Create new listing
        </button>
        <h1 className="w-full text-center text-sm text-white font-medium md:hidden">Manage listing</h1>
      </div>

      {/* Main Content */}
      <main className="flex-1 bg-white rounded-t-3xl overflow-auto">
        <div className="max-w-2xl md:max-w-full mx-auto px-4 py-6 space-y-4">
          {loading && <p className="text-center text-gray-500">Loading listings...</p>}

          {!loading && listings.length === 0 && (
            <p className="text-center text-gray-500">No listings found.</p>
          )}

          <div className='md:flex md:w-full md:flex-wrap gap-8'>
            {!loading && listings &&
              listings
                .map((listing) => (
                  <ManageLIstingCard
                    key={listing._id}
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

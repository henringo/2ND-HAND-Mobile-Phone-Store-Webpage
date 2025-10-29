import React from 'react';

const UserListings = ({ listings }) => {
  return (
    <div className="mt-4">
      <h3 className="text-lg font-semibold mb-2">Listings</h3>
      {listings.length === 0 ? (
        <p className="text-sm text-gray-500">No listings found for this user.</p>
      ) : (
        <ul className="list-disc pl-5 text-sm">
          {listings.map((listing) => (
            <li key={listing._id}>
              {listing.title} — ${listing.price}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default UserListings;

import React from 'react';

const UserReviews = ({ reviews }) => {
  return (
    <div className="mt-4">
      <h3 className="text-lg font-semibold mb-2">Reviews</h3>
      {reviews.length === 0 ? (
        <p className="text-sm text-gray-500">No reviews found for this user.</p>
      ) : (
        <ul className="list-disc pl-5 text-sm">
          {reviews.map((review) => (
            <li key={review._id}>
              <strong>{review.phone?.title || 'Listing'}:</strong> {review.comment}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default UserReviews;

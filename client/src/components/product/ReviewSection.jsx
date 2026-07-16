import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import StarRating from '../ui/StarRating';
import Button from '../ui/Button';
import { productApi } from '../../api/productApi';
import { useAuth } from '../../context/AuthContext';

export default function ReviewSection({ product, onUpdated }) {
  const { user, isAuthenticated } = useAuth();
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const myReview = product.reviews?.find((r) => r.user?._id === user?._id || r.user === user?._id);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const res = myReview
        ? await productApi.updateReview(product._id, { rating, comment: data.comment })
        : await productApi.addReview(product._id, { rating, comment: data.comment });
      toast.success(myReview ? 'Review updated' : 'Review submitted');
      onUpdated(res.data.product);
      reset();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await productApi.deleteReview(product._id);
      toast.success('Review deleted');
      onUpdated(res.data.product);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <span className="text-4xl font-display font-bold">{product.ratings?.toFixed(1)}</span>
        <div>
          <StarRating rating={product.ratings} size={18} />
          <p className="text-sm text-[var(--color-ink-muted)] mt-1">{product.numReviews} reviews</p>
        </div>
      </div>

      {isAuthenticated && user?.role === 'buyer' && (
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] p-4 space-y-3">
          <p className="text-sm font-medium">{myReview ? 'Update your review' : 'Write a review'}</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)}>
                <StarRating rating={n <= rating ? 5 : 0} size={20} />
              </button>
            ))}
          </div>
          <textarea
            {...register('comment', { required: true })}
            defaultValue={myReview?.comment}
            rows={3}
            placeholder="Share your experience with this product..."
            className="w-full rounded-xl border border-[var(--color-border)] dark:border-[var(--color-dark-border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--color-primary-500)]"
          />
          <div className="flex gap-2">
            <Button type="submit" loading={submitting} size="sm">
              {myReview ? 'Update review' : 'Submit review'}
            </Button>
            {myReview && (
              <Button type="button" variant="danger" size="sm" onClick={handleDelete}>
                Delete
              </Button>
            )}
          </div>
        </form>
      )}

      <div className="space-y-4">
        {product.reviews?.length === 0 && (
          <p className="text-sm text-[var(--color-ink-muted)]">No reviews yet. Be the first to review this product.</p>
        )}
        {product.reviews
          ?.slice()
          .reverse()
          .map((r) => (
            <div key={r._id} className="border-b border-[var(--color-border)] dark:border-[var(--color-dark-border)] pb-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{r.name}</p>
                <StarRating rating={r.rating} size={12} />
              </div>
              <p className="text-sm text-[var(--color-ink-muted)] mt-1">{r.comment}</p>
            </div>
          ))}
      </div>
    </div>
  );
}

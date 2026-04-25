import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Collection from '../Components/Collection/Collection';

const Product = () => {
  const { search } = useLocation();

  useLayoutEffect(() => {
    const forceScrollTop = () => {
      window.scrollTo(0, 0);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    forceScrollTop();

    const timeoutOne = window.setTimeout(forceScrollTop, 0);
    const timeoutTwo = window.setTimeout(forceScrollTop, 80);
    const timeoutThree = window.setTimeout(forceScrollTop, 220);

    return () => {
      window.clearTimeout(timeoutOne);
      window.clearTimeout(timeoutTwo);
      window.clearTimeout(timeoutThree);
    };
  }, [search]);

  return (
    <div>
      <Collection key={search || 'all-products'} />
    </div>
  );
};

export default Product;

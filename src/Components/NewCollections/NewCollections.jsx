import React, { useEffect, useState } from 'react';
import './NewCollections.css';
import axios from 'axios';
import { Link } from 'react-router-dom';
import API_BASE_URL from '../../config/api';

const NewCollections = () => {
  const [collectionItems, setCollectionItems] = useState([]);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/newcollections`)
      .then((res) => setCollectionItems(res.data || []))
      .catch((err) => console.error('Error fetching new collections:', err));
  }, []);

  return (
    <section className="new-collections">
      <div className="new-collections-shell">
        <div className="new-collections-heading">
          <h1>NEW COLLECTIONS</h1>
          <hr />
        </div>

        <div className="new-collections-grid">
          {collectionItems.length > 0 ? collectionItems.map((item) => (
            <article key={item.id} className="new-collections-card">
              <span className="new-collections-badge">New</span>
              <Link to={`/product/${item.id}`} className="new-collections-media">
                <img src={item.images?.[0]} alt={item.name} />
              </Link>
              <div className="new-collections-footer">
                <div className="new-collections-copy">
                  <p className="new-collections-title">{item.category}</p>
                  <h3>{item.name}</h3>
                </div>
                <div className="new-collections-prices">
                  <span className="new-collections-price">Rs. {Number(item.new_price || 0).toLocaleString('en-IN')}</span>
                  <span className="new-collections-old-price">Rs. {Number(item.old_price || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </article>
          )) : (
            <p className="new-collections-empty">No newly added products available yet.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default NewCollections;

import React from 'react'
import { useState, useEffect } from 'react'
import Search from './components/Search.jsx'
import Spinner from './components/Spinner.jsx'
import MovieCard from './components/MovieCard.jsx'
import { useDebounce } from 'react-use'

const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  }
};

const App = () => {

  const [searchTerm, setsearchTerm] = useState('');
  const [errorMessage, seterrorMessage] = useState('');
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deboucedSearchTerm, setDeboucedSearchTerm] = useState('');

  useDebounce(() => setDeboucedSearchTerm(searchTerm), 500, [searchTerm]);

  const fetchMovies = async (query = '') => {
    setIsLoading(true);
    seterrorMessage('');

    try {
      const endpoint = query
      ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
      : `${API_BASE_URL}/discover/movie?sort_by=desc`;
      const data = await fetch(endpoint, options);

      if(!data.ok) throw new Error("faild to fetch movies");
      
      const response = await data.json();

      if(response.Response == 'False') {
        seterrorMessage(response.Error || `Failed to fetch movies`);
        setMovieList([]);
        return;
      }
      console.log(response)
      setMovieList(response.results || []);
        
    } catch (error) {
      console.log(`Error while fetching: ${error}`);
      seterrorMessage(`Error while fetching Movies. Please Try again later.`)
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchMovies(deboucedSearchTerm);
  }, [deboucedSearchTerm])

  return (
    <main>
      <div className='pattern' />

      <div className='wrapper'>
        <header>
          <img src="/hero-img.png" alt="hero-img" />
          <h1>Find <span className='text-gradient'>Movies</span> You'll Enjoy Without The Hassle</h1>
        </header>

        <Search searchTerm={searchTerm} setsearchTerm={setsearchTerm} />
      </div>

      <section className='all-movies'>
        <h2 className='mt-10'>Movie List</h2>

        {isLoading ? (
          <Spinner />
        ) : errorMessage ? (
          <p className='text-red-500'>{errorMessage}</p>
        ) : (
          <ul>
            {movieList.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </ul>
        )}

      </section>

    </main>
  )
}

export default App

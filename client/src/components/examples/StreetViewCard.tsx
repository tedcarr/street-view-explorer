import StreetViewCard from '../StreetViewCard';

export default function StreetViewCardExample() {
  return (
    <div className="w-64">
      <StreetViewCard
        apiKey=""
        location="Downtown Vancouver, BC"
        coordinates={{ lat: 49.2827, lng: -123.1207 }}
        onClick={() => console.log('Street View card clicked')}
      />
    </div>
  );
}

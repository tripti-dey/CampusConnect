export default function Loading({
    message = "Loading..."
}) {
    return (
        <div className="message" role="status">
            <div className="spinner"></div>
            <p>{message}</p>
        </div>
    );
}

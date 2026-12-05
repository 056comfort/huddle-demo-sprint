import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { endpoints, apiFetch } from "../../api/apiConfig";
import HuddleLogo from "../HuddleLogo";

function CreateChannel() {
  const [channelName, setChannelName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanName = channelName.trim();

    if (!cleanName) {
      setError("Please enter a channel name.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await apiFetch(endpoints.channels, {
        method: "POST",
        body: JSON.stringify({ name: cleanName }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        navigate("/login");
        return;
      }

      if (!res.ok) {
        setError(data.message || "Could not create the channel.");
        return;
      }

      const channel = data.channel || data;
      navigate(`/channel/${channel.id}`);
    } catch (err) {
      console.error(err);
      setError("Cannot reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-card">
      <div className="brand">
        <HuddleLogo />
      </div>

      <h1>Create a channel</h1>

      <p className="auth-description">
        Give your team a place to have focused conversations.
      </p>

      <form onSubmit={handleSubmit} className="channel-form">
        <label htmlFor="create-channel-name">Channel name</label>

        <input
          id="create-channel-name"
          type="text"
          value={channelName}
          onChange={(event) => {
            setChannelName(event.target.value);
            setError("");
          }}
          placeholder="e.g. design"
          autoComplete="off"
          disabled={loading}
        />

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? "Creating..." : "Create channel"}
        </button>
      </form>

      <p className="secondary-action">
        Already have a channel?{" "}
        <Link to="/join-channel">Join a channel</Link>
      </p>
    </section>
  );
}

export default CreateChannel;
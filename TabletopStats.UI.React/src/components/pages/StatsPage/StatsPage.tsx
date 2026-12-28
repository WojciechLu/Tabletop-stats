import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { SimpleTable, Theme, type ReactColumnDef } from "@simple-table/react";
import "@simple-table/react/styles.css";
import sessionLogService from "../../../services/sessionLogService";
import { guid } from "../../../models/types/Guid";
import { SessionLogParsed } from "../../../models/SessionLog";
import Footer from "./Footer";
import CreateSessionLogModal from "../../common/Modal/CreateSessionLogModal";
import StatsForm from "./StatsForm";

const ROWS_PER_PAGE = 10;
const headers: ReactColumnDef[] = [
  {
    accessor: "sessionId",
    label: "ID",
    width: 80,
    sortable: false,
    type: "string",
    hide: true,
  },
  {
    accessor: "sessionName",
    label: "Session Name",
    width: 200,
    sortable: true,
    type: "string",
  },
  {
    accessor: "rpgSystemName",
    label: "Rpg System",
    width: 120,
    sortable: true,
    type: "string",
  },
  {
    accessor: "description",
    label: "Description",
    width: 100,
    sortable: true,
    type: "string",
    hide: true,
  },
  {
    accessor: "gameMasterName",
    label: "Game Master",
    width: 150,
    sortable: true,
    type: "string",
  },
  {
    accessor: "playerNames",
    label: "Players",
    minWidth: 80,
    width: "1fr",
    sortable: false,
    type: "other",
  },
  {
    accessor: "parsedStartTime",
    label: "Date",
    width: 150,
    sortable: true,
    type: "date",
  },
  {
    accessor: "duration",
    label: "Duration [h]",
    width: 150,
    sortable: true,
    type: "string",
  },
];

const StatsPage = ({
  height = "300px",
  theme,
}: {
  height?: string | number;
  theme?: Theme;
}) => {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(ROWS_PER_PAGE);
  const [showModal, onShowModal] = useState<boolean>(false);
  const [isModalExpanded, setIsModalExpanded] = useState(false);

  const { isPending, isError, error, data, isFetching } = useQuery({
    queryKey: ["playerSessionLogs", pageNumber, pageSize],
    queryFn: () =>
      sessionLogService.fetchPlayerSessionLogs(
        pageNumber,
        pageSize,
        guid("D6434E4D-0B8C-4892-9803-4702038BB818")
      ),
    placeholderData: keepPreviousData,
  });

  const parsedRows: SessionLogParsed[] = useMemo(() => {
    if (!data) return [];
    return data.data.map((value) => {
      const parsedRow: SessionLogParsed = {
        sessionId: value.sessionId,
        sessionName: value.sessionName,
        description: value.description,
        parsedStartTime: value.startTime.split("T")[0],
        parsedEndTime: value.endTime.split("T")[0],
        duration: `${value.duration.split(":")[0]}:${value.duration.split(":")[1]}`,
        playerNames: value.players.map((x) => x.name),
        gameMasterName: value.gameMaster?.name,
        rpgSystemName: value.rpgSystem.name,
      };
      return parsedRow;
    });
  }, [pageNumber, pageSize, data]);

  const onCreateLogClick = () => {
    onShowModal(true);
  };

  const onCloseModal = () => {
    onShowModal(false);
    setIsModalExpanded(false);
  };

  if (isPending) {
    return <span>Loading...</span>;
  }

  if (isError) {
    return <span>Error: {error.message}</span>;
  }

  return (
    <>
      <SimpleTable
        columns={headers}
        enableColumnEditor={true}
        height={height}
        getRowId={({ row }) => row.sessionId}        
        selectableCells
        rows={parsedRows}
        rowsPerPage={pageSize}
        serverSidePagination
        enablePagination
        oddColumnBackground
        footerRenderer={(props) => (
          <Footer {...props} onCreateLogClick={onCreateLogClick} />
        )}
      />
      {showModal && (
        <CreateSessionLogModal
          onCloseModal={onCloseModal}
          title="Create session log"
          isExpanded={isModalExpanded}
        >
          <StatsForm onExpandedChange={setIsModalExpanded} />
        </CreateSessionLogModal>
      )}
    </>
  );
};

export default StatsPage;
